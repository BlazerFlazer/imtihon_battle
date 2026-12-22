'use client';

import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BADGE_CHECK_EVENT } from '@/components/badge-celebration';
import { useApiFetch } from '@/lib/client/api-context';
import type { TitleView } from '@/lib/shared/titles';

/** Fired after an answer or a battle that took the player to a new level. */
export const LEVEL_UP_EVENT = 'ib:level-up';

export function celebrateLevel(level: number, xp: number) {
  window.dispatchEvent(new CustomEvent(LEVEL_UP_EVENT, { detail: { level, xp } }));
}

/** The gift waits for a later visit once "Later" was pressed in this tab. */
const GIFT_LATER_KEY = 'ib-gift-later';

const MilestoneScreen = dynamic(() => import('./milestone-screen'), { ssr: false });
const TitleStamp = dynamic(() => import('./title-stamp'), { ssr: false });
const GiftEnvelope = dynamic(() => import('./gift-envelope'), { ssr: false });
const LevelUpPanel = dynamic(() => import('./level-up-panel'), { ssr: false });

type Moment =
  { kind: 'milestone'; title: TitleView } | { kind: 'title'; title: TitleView } | { kind: 'gift' };

interface MomentsResponse {
  gift: boolean;
  titles: TitleView[];
}

const STREAK_CODES = ['STREAK_100', 'STREAK_30', 'STREAK_7'] as const;

/** A Radix dialog (a badge, a confirmation) is open: moments wait their turn behind it. */
function dialogOpen() {
  return document.querySelector('[role="dialog"][data-state="open"]') !== null;
}

/**
 * The rare, once-only moments: a streak milestone (7, 30, 100 days) on the full screen, the
 * stamp of a new title, the newcomer gift and a new level. Mounted next to the badge
 * celebration and asked on the same signal; the visuals are downloaded only when one is due.
 */
export function Moments() {
  const api = useApiFetch();
  const [queue, setQueue] = useState<Moment[]>([]);
  const [ready, setReady] = useState(false);
  const [level, setLevel] = useState<{ level: number; xp: number; key: number } | null>(null);
  const titlesMarked = useRef(false);
  const queued = useRef(new Set<string>());

  const check = useCallback(async () => {
    try {
      const data = await api<MomentsResponse>('/api/me/moments');
      const next: Moment[] = [];
      // The highest streak title earned gets the full screen; any lower one rides along.
      const streakTitle = STREAK_CODES.map((code) =>
        data.titles.find((title) => title.code === code),
      ).find(Boolean);
      if (streakTitle) next.push({ kind: 'milestone', title: streakTitle });
      for (const title of data.titles) {
        if (!title.code.startsWith('STREAK_')) next.push({ kind: 'title', title });
      }
      if (data.gift && !sessionStorage.getItem(GIFT_LATER_KEY)) next.push({ kind: 'gift' });
      const fresh = next.filter((moment) => {
        const key =
          moment.kind === 'gift' ? 'gift' : `${moment.title.code}:${moment.title.subjectId}`;
        if (queued.current.has(key)) return false;
        queued.current.add(key);
        return true;
      });
      if (fresh.length === 0) return;
      // New titles arrived after the last ones were marked: mark again once one is on screen.
      if (fresh.some((moment) => moment.kind !== 'gift')) titlesMarked.current = false;
      setQueue((current) => [...current, ...fresh]);
    } catch {
      // A missed celebration is not worth an error message.
    }
  }, [api]);

  useEffect(() => {
    void check();
    const onCheck = () => void check();
    const onLevel = (event: Event) => {
      const detail = (event as CustomEvent<{ level: number; xp: number }>).detail;
      if (detail) setLevel({ ...detail, key: Date.now() });
    };
    window.addEventListener(BADGE_CHECK_EVENT, onCheck);
    window.addEventListener(LEVEL_UP_EVENT, onLevel);
    return () => {
      window.removeEventListener(BADGE_CHECK_EVENT, onCheck);
      window.removeEventListener(LEVEL_UP_EVENT, onLevel);
    };
  }, [check]);

  const current = queue[0];

  // Wait for the badge dialog (and any other) to close before taking the screen.
  useEffect(() => {
    if (!current) return;
    if (!dialogOpen()) {
      setReady(true);
      return;
    }
    setReady(false);
    const timer = setInterval(() => {
      if (dialogOpen()) return;
      clearInterval(timer);
      setReady(true);
    }, 400);
    return () => clearInterval(timer);
  }, [current]);

  // Titles are marked seen as soon as the first of them is on screen: a closed tab must not
  // replay them forever.
  useEffect(() => {
    if (!ready || !current || current.kind === 'gift' || titlesMarked.current) return;
    titlesMarked.current = true;
    void api('/api/me/habits', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ titles: true }),
    }).catch(() => undefined);
  }, [ready, current, api]);

  const done = () => {
    setReady(false);
    setQueue((items) => items.slice(1));
  };

  return (
    <>
      {ready && current?.kind === 'milestone' ? (
        <MilestoneScreen days={current.title.threshold} title={current.title} onDone={done} />
      ) : null}
      {ready && current?.kind === 'title' ? (
        <TitleStamp title={current.title} onDone={done} />
      ) : null}
      {ready && current?.kind === 'gift' ? (
        <GiftEnvelope
          onDone={(later) => {
            if (later) sessionStorage.setItem(GIFT_LATER_KEY, '1');
            done();
          }}
        />
      ) : null}
      {level ? (
        <LevelUpPanel
          key={level.key}
          level={level.level}
          xp={level.xp}
          onDone={() => setLevel(null)}
        />
      ) : null}
    </>
  );
}
