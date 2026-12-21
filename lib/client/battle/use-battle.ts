'use client';

import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { ApiRequestError } from '@/lib/client/api';
import { useApiFetch } from '@/lib/client/api-context';
import type { BattleEvent, BattleSnapshot } from '@/lib/shared/battle';
import { battleChannelName, type BattleRealtimeConfig } from '@/lib/shared/battle-realtime';
import { BATTLE_FALLBACK_GRACE_MS, BATTLE_REVEAL_MS } from '@/lib/shared/constants';
import { applyBattleEvent, livePhase, progressRank } from './state';

export type ConnectionState = 'connecting' | 'live' | 'reconnecting';

const EVENT_TYPES: BattleEvent['type'][] = [
  'player_joined',
  'player_left',
  'question_started',
  'answer_count',
  'question_ended',
  'leaderboard',
  'game_over',
  'battle_cancelled',
];
const POLL_MS = 2_000;

interface UseBattleOptions {
  initial: BattleSnapshot;
  realtime: BattleRealtimeConfig;
  userId: string;
  /** The projector screen of the host also drives the game, but never answers. */
  drive?: boolean;
}

/**
 * One battle as seen by this browser. The server is the only source of truth: the channel
 * only nudges the local copy, and every reconnect re-reads the full snapshot.
 */
export function useBattle({ initial, realtime, userId, drive = true }: UseBattleOptions) {
  const apiFetch = useApiFetch();
  const te = useTranslations('errors');
  const code = initial.code;
  const [snapshot, setSnapshot] = useState(initial);
  const [offset, setOffset] = useState(0);
  const [online, setOnline] = useState<string[] | null>(null);
  const [connection, setConnection] = useState<ConnectionState>('connecting');
  const snapshotRef = useRef(snapshot);
  snapshotRef.current = snapshot;

  const apply = useCallback((event: BattleEvent) => {
    if (event.type === 'presence') {
      setOnline(event.online);
      return;
    }
    setSnapshot((current) => applyBattleEvent(current, event));
  }, []);

  const refresh = useCallback(async () => {
    try {
      const sentAt = Date.now();
      const next = await apiFetch<BattleSnapshot>(`/api/battle/${code}`);
      const receivedAt = Date.now();
      setOffset(Date.parse(next.serverNow) - (sentAt + receivedAt) / 2);
      setSnapshot((current) => (progressRank(next) >= progressRank(current) ? next : current));
    } catch {
      // The next event, reconnect or poll tries again.
    }
  }, [apiFetch, code]);

  // ── Transport ───────────────────────────────────────────────────────
  useEffect(() => {
    let disposed = false;
    const cleanups: (() => void)[] = [];
    void refresh();

    if (realtime.mode === 'supabase') {
      void (async () => {
        const { RealtimeClient } = await import('@supabase/realtime-js');
        if (disposed) return;
        let token: { token: string; expiresAt: number } | null = null;
        const client = new RealtimeClient(`${realtime.url}/realtime/v1`, {
          params: { apikey: realtime.anonKey },
          accessToken: async () => {
            if (!token || token.expiresAt * 1000 - Date.now() < 60_000) {
              token = await apiFetch<{ token: string; expiresAt: number }>(
                `/api/battle/${code}/realtime`,
              );
            }
            return token.token;
          },
        });
        const channel = client.channel(battleChannelName(code), {
          config: { private: true, presence: { key: userId } },
        });
        for (const type of EVENT_TYPES) {
          channel.on('broadcast', { event: type }, (message) =>
            apply(message.payload as BattleEvent),
          );
        }
        channel.on('presence', { event: 'sync' }, () => {
          setOnline(Object.keys(channel.presenceState()));
        });
        channel.subscribe((status) => {
          if (status === 'SUBSCRIBED') {
            setConnection('live');
            void channel.track({ joinedAt: Date.now() });
            void refresh();
          } else {
            setConnection('reconnecting');
          }
        });
        cleanups.push(() => {
          void client.removeChannel(channel);
          client.disconnect();
        });
      })();
    } else if (realtime.mode === 'sse') {
      const controller = new AbortController();
      cleanups.push(() => controller.abort());
      void (async () => {
        let backoff = 500;
        while (!disposed) {
          try {
            const response = await fetch(`/api/battle/${code}/events`, {
              signal: controller.signal,
              headers: { Accept: 'text/event-stream' },
            });
            if (!response.ok || !response.body) throw new Error(`events ${response.status}`);
            setConnection('live');
            backoff = 500;
            void refresh();
            const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
            let buffer = '';
            for (;;) {
              const { value, done } = await reader.read();
              if (done) break;
              buffer += value;
              let end = buffer.indexOf('\n\n');
              while (end !== -1) {
                const chunk = buffer.slice(0, end);
                buffer = buffer.slice(end + 2);
                if (chunk.startsWith('data: ')) apply(JSON.parse(chunk.slice(6)) as BattleEvent);
                end = buffer.indexOf('\n\n');
              }
            }
          } catch {
            // Network drop or abort; retried below unless the page is closing.
          }
          if (disposed) break;
          setConnection('reconnecting');
          await new Promise((resolve) => setTimeout(resolve, backoff));
          backoff = Math.min(backoff * 2, 8_000);
        }
      })();
    } else {
      setConnection('live');
      const timer = setInterval(() => void refresh(), POLL_MS);
      cleanups.push(() => clearInterval(timer));
    }

    // Phones sleep and lose sockets: catch up whenever the page comes back.
    const onVisible = () => {
      if (document.visibilityState === 'visible') void refresh();
    };
    const onOnline = () => void refresh();
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('online', onOnline);
    cleanups.push(() => {
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('online', onOnline);
    });

    return () => {
      disposed = true;
      for (const cleanup of cleanups) cleanup();
    };
    // `realtime` comes from the server and never changes for a mounted room.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code, realtime.mode, userId, apply, refresh, apiFetch]);

  // ── Actions ────────────────────────────────────────────────────────
  const post = useCallback(
    async (action: string, body?: unknown) =>
      apiFetch<unknown>(`/api/battle/${code}/${action}`, {
        method: 'POST',
        body: body === undefined ? undefined : JSON.stringify(body),
      }),
    [apiFetch, code],
  );

  const run = useCallback(
    async (action: string, body?: unknown) => {
      try {
        await post(action, body);
        await refresh();
        return true;
      } catch (error) {
        toast.error(error instanceof ApiRequestError ? error.message : te('NETWORK'));
        return false;
      }
    },
    [post, refresh, te],
  );

  const answer = useCallback(
    async (selectedIndex: number) => {
      const current = snapshotRef.current;
      const index = current.currentIndex;
      if (current.myAnswer?.index === index) return;
      setSnapshot((state) =>
        state.currentIndex === index ? { ...state, myAnswer: { index, selectedIndex } } : state,
      );
      try {
        await post('answer', { index, selectedIndex });
        // Mashʼal in the Mini App header flares with every answer.
        window.dispatchEvent(new CustomEvent('ib:answered', { detail: { streak: null } }));
      } catch (error) {
        if (error instanceof ApiRequestError && error.code === 'ALREADY_ANSWERED') {
          void refresh();
          return;
        }
        setSnapshot((state) =>
          state.myAnswer?.index === index && state.myAnswer.selectedIndex === selectedIndex
            ? { ...state, myAnswer: null }
            : state,
        );
        toast.error(error instanceof ApiRequestError ? error.message : te('ANSWER_NOT_SENT'));
        void refresh();
      }
    },
    [post, refresh, te],
  );

  const next = useCallback(
    async (index: number, from: 'question' | 'reveal', attempt = 0): Promise<void> => {
      try {
        await post('next', { index, from });
      } catch (error) {
        // A clock a little ahead of the server's: try again shortly, a few times at most.
        if (error instanceof ApiRequestError && error.code === 'TOO_EARLY' && attempt < 5) {
          setTimeout(() => void next(index, from, attempt + 1), 1_000);
          return;
        }
      }
      void refresh();
    },
    [post, refresh],
  );

  // ── Auto-advance ───────────────────────────────────────────────────
  // The host's devices move the game on as soon as the server allows it; players step in
  // a few seconds later (with jitter, so 50 phones do not fire at once) if the host is gone.
  const jitter = useRef(Math.floor(Math.random() * 2_000));
  const isDriver = drive && (snapshot.isHost || snapshot.isPlayer);
  const { status, phase, currentIndex, revealedAt, question, isHost } = snapshot;
  useEffect(() => {
    if (!isDriver || status !== 'IN_PROGRESS' || !question) return;
    const grace = isHost ? 0 : BATTLE_FALLBACK_GRACE_MS + jitter.current;
    const target =
      phase === 'reveal'
        ? Date.parse(revealedAt ?? question.deadline) + BATTLE_REVEAL_MS + grace + 150
        : Date.parse(question.deadline) + grace + 250;
    const from = phase === 'reveal' ? 'reveal' : 'question';
    const timer = setTimeout(
      () => void next(currentIndex, from),
      Math.max(0, target - (Date.now() + offset)),
    );
    return () => clearTimeout(timer);
  }, [isDriver, isHost, status, phase, currentIndex, revealedAt, question, offset, next]);

  const actions = useMemo(
    () => ({
      join: () => run('join'),
      leave: () => run('leave'),
      start: () => run('start'),
      cancel: () => run('cancel'),
      answer,
      next: () =>
        next(
          snapshotRef.current.currentIndex,
          snapshotRef.current.phase === 'reveal' ? 'reveal' : 'question',
        ),
      refresh,
    }),
    [run, answer, next, refresh],
  );

  return { snapshot, offset, online, connection, actions };
}

/**
 * Server time, re-rendered every `intervalMs`. The first render uses the snapshot's own
 * timestamp, so the server HTML and the hydrating client agree.
 */
export function useServerNow(offset: number, initialNow: string, intervalMs = 200): number {
  const [now, setNow] = useState(() => Date.parse(initialNow));
  useEffect(() => {
    setNow(Date.now() + offset);
    const timer = setInterval(() => setNow(Date.now() + offset), intervalMs);
    return () => clearInterval(timer);
  }, [offset, intervalMs]);
  return now;
}

export { livePhase };
