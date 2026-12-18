'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, Maximize, Minimize, Play, SkipForward, Users } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { MathText } from '@/components/math-text';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { livePhase, useBattle, useServerNow } from '@/lib/client/battle/use-battle';
import {
  formatBattleCode,
  type BattleShareLinks,
  type BattleSnapshot,
  type QrMatrix,
} from '@/lib/shared/battle';
import type { BattleRealtimeConfig } from '@/lib/shared/battle-realtime';
import { ANSWER_LETTERS, BATTLE_REVEAL_MS, type Locale } from '@/lib/shared/constants';
import { localize } from '@/lib/shared/localized';
import { cn } from '@/lib/utils';
import { Leaderboard } from '../../../_components/leaderboard';
import { Podium } from '../../../_components/podium';
import { QrCode } from '../../../_components/qr-code';
import { TimerRing } from '../../../_components/timer-ring';

interface BattleScreenProps {
  initial: BattleSnapshot;
  realtime: BattleRealtimeConfig;
  userId: string;
  locale: Locale;
  share: BattleShareLinks;
  qr: QrMatrix;
}

function useFullscreen() {
  const [active, setActive] = useState(false);
  useEffect(() => {
    const sync = () => setActive(document.fullscreenElement !== null);
    document.addEventListener('fullscreenchange', sync);
    return () => document.removeEventListener('fullscreenchange', sync);
  }, []);
  const toggle = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void document.documentElement.requestFullscreen().catch(() => {});
  };
  return { active, toggle };
}

export function BattleScreen({ initial, realtime, userId, locale, share, qr }: BattleScreenProps) {
  // Only the host's projector moves the game on; anyone else's screen just watches.
  const { snapshot, offset, connection, actions } = useBattle({
    initial,
    realtime,
    userId,
    drive: initial.isHost,
  });
  const now = useServerNow(offset, initial.serverNow);
  const phase = livePhase(snapshot, now);
  const fullscreen = useFullscreen();
  const [starting, setStarting] = useState(false);
  const joinUrl = share.web.replace(/^https?:\/\//, '');
  const t = useTranslations('battle');

  return (
    <div className="dark min-h-dvh bg-background text-foreground">
      {/* The heat-map strip that marks every battle screen. */}
      <span aria-hidden="true" className="animate-thermal bg-thermal block h-2" />
      <div className="flex min-h-[calc(100dvh-0.5rem)] flex-col gap-6 p-6 lg:p-10">
        <header className="flex items-center gap-4 border-b-2 border-dashed border-border pb-4">
          <span className="font-display text-xl">Imtihon Battle</span>
          <span className="rounded-[6px] border-2 border-border-strong px-4 py-1.5 font-display text-lg tabular-nums">
            {t('screen.code', { code: formatBattleCode(snapshot.code) })}
          </span>
          <span className="ml-auto inline-flex items-center gap-2 text-lg font-bold tabular-nums">
            <Users className="size-5" aria-hidden="true" />
            {snapshot.players.length}
          </span>
          <span
            className={cn(
              'size-3 rounded-full',
              connection === 'live' ? 'bg-ok' : 'animate-pulse bg-marker',
            )}
            role="status"
            aria-label={connection === 'live' ? t('screen.connected') : t('screen.connecting')}
          />
          <Button
            variant="ghost"
            size="icon"
            onClick={fullscreen.toggle}
            aria-label={fullscreen.active ? t('screen.exitFullscreen') : t('screen.fullscreen')}
          >
            {fullscreen.active ? <Minimize /> : <Maximize />}
          </Button>
        </header>

        <main className="flex flex-1 flex-col">
          {phase === 'lobby' ? (
            <ScreenLobby
              snapshot={snapshot}
              locale={locale}
              qr={qr}
              joinUrl={joinUrl}
              starting={starting}
              onStart={async () => {
                setStarting(true);
                await actions.start();
                setStarting(false);
              }}
            />
          ) : phase === 'countdown' && snapshot.question ? (
            <ScreenCountdown snapshot={snapshot} now={now} />
          ) : (phase === 'question' || phase === 'reveal') && snapshot.question ? (
            <ScreenRound
              snapshot={snapshot}
              phase={phase}
              now={now}
              locale={locale}
              onNext={() => void actions.next()}
            />
          ) : phase === 'finished' ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-10">
              <h1 className="font-display text-[3.5rem] leading-none">{t('screen.winners')}</h1>
              <Podium entries={snapshot.leaderboard} large />
              <Leaderboard
                entries={snapshot.leaderboard.slice(3)}
                limit={7}
                large
                className="w-full max-w-3xl"
              />
            </div>
          ) : (
            <p className="m-auto font-display text-[2.5rem] leading-tight text-ink-soft">
              {t('cancelledTitle')}
            </p>
          )}
        </main>
      </div>
    </div>
  );
}

function ScreenLobby({
  snapshot,
  locale,
  qr,
  joinUrl,
  starting,
  onStart,
}: {
  snapshot: BattleSnapshot;
  locale: Locale;
  qr: QrMatrix;
  joinUrl: string;
  starting: boolean;
  onStart: () => void;
}) {
  const reduceMotion = useReducedMotion();
  const t = useTranslations('battle');
  const tc = useTranslations('common');
  return (
    <div className="flex flex-1 flex-col gap-8">
      <div className="grid flex-1 items-center gap-10 lg:grid-cols-[1fr_auto]">
        <div>
          <p className="text-3xl font-semibold text-ink-soft">
            {localize(snapshot.subjectTitle, locale)}
            {snapshot.topicTitle ? ` · ${localize(snapshot.topicTitle, locale)}` : ''} ·{' '}
            {tc('questionsN', { count: snapshot.questionCount })}
          </p>
          <h1 className="mt-4 font-display text-[clamp(2.5rem,5vw,4.5rem)] leading-tight">
            {t('screen.openOnPhone')}
          </h1>
          <p className="mt-2 text-[clamp(1.5rem,2.6vw,2.5rem)] font-bold break-all text-primary-ink">
            {joinUrl}
          </p>
          <p className="mt-8 font-hand text-[2.5rem] leading-none text-primary-ink">
            {t('screen.orCode')}
          </p>
          <p className="mt-3 font-display text-[clamp(5rem,12vw,10rem)] leading-none tracking-wider tabular-nums">
            <span className="mark-marker">{formatBattleCode(snapshot.code)}</span>
          </p>
        </div>
        <QrCode
          qr={qr}
          label={t('screen.joinLink', { url: joinUrl })}
          className="size-[min(42vh,30vw)] justify-self-center p-5"
        />
      </div>
      <div className="flex items-end gap-6">
        <ul className="flex min-h-16 flex-1 flex-wrap gap-3" aria-label={t('lobbyView.players')}>
          <AnimatePresence initial={false}>
            {snapshot.players.map((player) => (
              <motion.li
                key={player.userId}
                initial={reduceMotion ? false : { opacity: 0, scale: 0.5, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.5 }}
                transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                className="flex items-center gap-2 rounded-[8px] border-2 border-edge bg-card py-1.5 pr-5 pl-1.5 text-xl font-bold shadow-[3px_3px_0_var(--edge)] odd:-rotate-1 even:rotate-1"
              >
                <Avatar name={player.name} src={player.photoUrl} size="md" pro={player.isPro} />
                {player.name}
              </motion.li>
            ))}
          </AnimatePresence>
          {snapshot.players.length === 0 ? (
            <li className="font-hand text-[2rem] leading-none text-primary-ink">
              <span className="text-shimmer">{t('screen.waiting')}</span>
            </li>
          ) : null}
        </ul>
        {snapshot.isHost ? (
          <Button
            size="xl"
            leftIcon={<Play />}
            loading={starting}
            disabled={snapshot.players.length === 0}
            onClick={onStart}
          >
            {t('lobbyView.start')}
          </Button>
        ) : null}
      </div>
    </div>
  );
}

function ScreenCountdown({ snapshot, now }: { snapshot: BattleSnapshot; now: number }) {
  const t = useTranslations('battle.round');
  const question = snapshot.question;
  if (!question) return null;
  const left = Math.max(1, Math.ceil((Date.parse(question.startsAt) - now) / 1000));
  return (
    <div className="m-auto flex flex-col items-center gap-6 text-center">
      <p className="font-hand text-[3rem] leading-none text-primary-ink">
        {t('questionOf', { n: question.index + 1, total: question.total })}
      </p>
      <span className="bg-thermal grid size-64 -rotate-3 place-items-center rounded-[24px] border-4 border-edge font-display text-[9rem] leading-none tabular-nums shadow-[8px_10px_0_var(--edge)]">
        {left}
      </span>
    </div>
  );
}

function ScreenRound({
  snapshot,
  phase,
  now,
  locale,
  onNext,
}: {
  snapshot: BattleSnapshot;
  phase: 'question' | 'reveal';
  now: number;
  locale: Locale;
  onNext: () => void;
}) {
  const t = useTranslations('battle');
  const tc = useTranslations('common');
  const question = snapshot.question;
  if (!question) return null;
  const reveal = phase === 'reveal' ? snapshot.reveal : null;
  const answered = Math.max(1, reveal ? reveal.counts.reduce((sum, count) => sum + count, 0) : 1);
  const revealLeft = snapshot.revealedAt
    ? Math.max(0, Date.parse(snapshot.revealedAt) + BATTLE_REVEAL_MS - now)
    : 0;

  return (
    <div className={cn('grid flex-1 gap-8', reveal && 'xl:grid-cols-[1fr_minmax(0,32rem)]')}>
      <div className="flex flex-col gap-8">
        <div className="flex items-center gap-6">
          <p className="font-hand text-[2.75rem] leading-none text-primary-ink tabular-nums">
            {question.index + 1} / {question.total}
          </p>
          <p className="text-3xl font-semibold text-ink-soft tabular-nums">
            {t('screen.answers', { count: snapshot.answerCount, total: snapshot.players.length })}
          </p>
          <div className="ml-auto">
            {reveal ? (
              snapshot.isHost ? (
                <Button size="lg" rightIcon={<SkipForward />} onClick={onNext}>
                  {t('screen.next', { seconds: Math.ceil(revealLeft / 1000) })}
                </Button>
              ) : null
            ) : (
              <TimerRing
                startsAt={question.startsAt}
                deadline={question.deadline}
                now={now}
                className="size-36 text-3xl"
                strokeWidth={9}
              />
            )}
          </div>
        </div>
        <h1 className="text-[clamp(2rem,3.6vw,3.75rem)] leading-tight font-bold text-balance">
          <MathText text={localize(question.text, locale)} />
        </h1>
        {question.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- question images come from storage with unknown sizes
          <img
            src={question.imageUrl}
            alt=""
            className="max-h-[30vh] self-start rounded-card object-contain"
          />
        ) : null}
        <ul className="grid flex-1 content-end gap-4 md:grid-cols-2">
          {question.options.map((option, index) => {
            const isCorrect = reveal?.correctIndex === index;
            const count = reveal?.counts[index] ?? 0;
            return (
              <li
                key={index}
                className={cn(
                  'relative flex min-h-24 items-center gap-5 overflow-hidden rounded-card border-2 px-6 py-4 text-[clamp(1.25rem,2vw,2rem)] font-semibold transition-opacity duration-300',
                  reveal
                    ? isCorrect
                      ? 'border-ok bg-success-soft shadow-[4px_4px_0_var(--ok)]'
                      : 'border-border bg-card opacity-45'
                    : 'border-edge bg-card shadow-(--elev-sticker)',
                )}
              >
                {reveal ? (
                  <span
                    aria-hidden="true"
                    className={cn(
                      'absolute inset-y-0 left-0 transition-[width] duration-700 ease-out',
                      isCorrect ? 'bg-ok/20' : 'bg-muted',
                    )}
                    style={{ width: `${(count / answered) * 100}%` }}
                  />
                ) : null}
                <span
                  className={cn(
                    // The printed answer bubble from the exam sheet.
                    'relative grid size-14 shrink-0 place-items-center rounded-full border-[3px] font-display text-2xl',
                    isCorrect
                      ? 'border-ok bg-ok text-[#10241b]'
                      : 'border-primary-ink text-foreground',
                  )}
                >
                  {isCorrect ? (
                    <Check className="size-8" strokeWidth={3} aria-label={tc('correctAnswer')} />
                  ) : (
                    ANSWER_LETTERS[index]
                  )}
                </span>
                <span className="relative flex-1">
                  <MathText text={localize(option, locale)} />
                </span>
                {reveal ? (
                  <span className="relative font-display text-3xl tabular-nums">{count}</span>
                ) : null}
              </li>
            );
          })}
        </ul>
      </div>
      {reveal ? (
        <aside className="flex flex-col gap-4">
          <h2 className="font-display text-3xl">{t('round.standings')}</h2>
          <Leaderboard entries={snapshot.leaderboard} limit={8} large showLast />
        </aside>
      ) : null}
    </div>
  );
}
