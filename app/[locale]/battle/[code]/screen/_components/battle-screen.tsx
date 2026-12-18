'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { Check, CornersIn, CornersOut, Users } from '@/components/icons';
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
  // The gradient is for the game itself and the winners; the lobby stays forest.
  const live = phase !== 'lobby' && phase !== 'cancelled';

  return (
    <div className={cn('dark min-h-dvh text-foreground', live ? 'bg-arena' : 'bg-background')}>
      <div className="flex min-h-dvh flex-col gap-6 p-6 lg:p-10">
        <header className="flex items-center gap-6 rounded-sm bg-background px-6 py-4">
          <span className="title text-2xl">Imtihon Battle</span>
          <span className="data text-xl text-lime">
            {t('screen.code', { code: formatBattleCode(snapshot.code) })}
          </span>
          <span className="ml-auto inline-flex items-center gap-2 data text-xl font-semibold">
            <Users className="size-6" />
            {snapshot.players.length}
          </span>
          <span
            className={cn('text-sm', connection === 'live' ? 'text-foreground' : 'text-lime')}
            role="status"
          >
            {connection === 'live' ? t('screen.connected') : t('screen.connecting')}
          </span>
          <Button
            variant="ghost"
            size="icon"
            onClick={fullscreen.toggle}
            aria-label={fullscreen.active ? t('screen.exitFullscreen') : t('screen.fullscreen')}
          >
            {fullscreen.active ? <CornersIn /> : <CornersOut />}
          </Button>
        </header>

        <main id="main" tabIndex={-1} className="flex flex-1 flex-col">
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
            <div className="flex flex-1 flex-col gap-8 rounded-sm bg-background p-10">
              <h1 className="title text-[clamp(4rem,8vw,8rem)] leading-[0.85]">
                {t('screen.winners')}
              </h1>
              <Podium entries={snapshot.leaderboard} large />
              <Leaderboard
                entries={snapshot.leaderboard.slice(3)}
                limit={7}
                large
                className="mx-auto w-full max-w-4xl"
              />
            </div>
          ) : (
            <p className="m-auto title text-[3rem] text-ink-soft">{t('cancelledTitle')}</p>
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
            {[
              localize(snapshot.subjectTitle, locale),
              snapshot.topicTitle ? localize(snapshot.topicTitle, locale) : null,
              tc('questionsN', { count: snapshot.questionCount }),
            ]
              .filter(Boolean)
              .join(', ')}
          </p>
          <h1 className="mt-6 title text-[clamp(3rem,6vw,6rem)] leading-[0.9]">
            {t('screen.openOnPhone')}
          </h1>
          <p className="mt-4 data text-[clamp(1.5rem,2.6vw,2.5rem)] font-semibold break-all text-lime">
            {joinUrl}
          </p>
          <p className="mt-10 text-3xl font-semibold text-ink-soft">{t('screen.orCode')}</p>
          <p className="mt-3 data text-[clamp(5rem,12vw,11rem)] leading-none font-semibold tracking-wider text-lime">
            {formatBattleCode(snapshot.code)}
          </p>
        </div>
        <QrCode
          qr={qr}
          label={t('screen.joinLink', { url: joinUrl })}
          className="size-[min(42vh,30vw)] justify-self-center p-6"
        />
      </div>
      <div className="flex items-end gap-6 border-t border-border pt-6">
        <ul className="flex min-h-16 flex-1 flex-wrap gap-3" aria-label={t('lobbyView.players')}>
          <AnimatePresence initial={false}>
            {snapshot.players.map((player) => (
              <motion.li
                key={player.userId}
                initial={reduceMotion ? false : { opacity: 0, scale: 0.5, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.5 }}
                transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                className="flex items-center gap-3 rounded-sm bg-surface-2 py-2 pr-5 pl-2 text-xl font-semibold"
              >
                <Avatar name={player.name} src={player.photoUrl} size="md" pro={player.isPro} />
                {player.name}
              </motion.li>
            ))}
          </AnimatePresence>
          {snapshot.players.length === 0 ? (
            <li className="text-3xl text-ink-soft">{t('screen.waiting')}</li>
          ) : null}
        </ul>
        {snapshot.isHost ? (
          <Button
            size="xl"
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
    <div className="m-auto flex flex-col items-start gap-6 rounded-sm bg-background p-16">
      <p className="text-4xl font-semibold text-ink-soft">
        {t('questionOf', { n: question.index + 1, total: question.total })}
      </p>
      <span className="title text-[18rem] leading-[0.8] text-lime">{left}</span>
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
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-8 rounded-sm bg-background px-8 py-4">
          <p className="data text-[2.75rem] font-semibold">
            {question.index + 1}/{question.total}
          </p>
          <p className="text-3xl text-ink-soft">
            {t('screen.answers', { count: snapshot.answerCount, total: snapshot.players.length })}
          </p>
          <div className="ml-auto">
            {reveal ? (
              snapshot.isHost ? (
                <Button size="lg" onClick={onNext}>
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
        <h1 className="rounded-sm bg-background px-8 py-6 font-sans text-[clamp(2rem,3.6vw,3.75rem)] leading-tight font-semibold tracking-normal text-balance normal-case">
          <MathText text={localize(question.text, locale)} />
        </h1>
        {question.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- question images come from storage with unknown sizes
          <img
            src={question.imageUrl}
            alt=""
            className="max-h-[30vh] self-start rounded-sm bg-white object-contain"
          />
        ) : null}
        <ul className="grid flex-1 content-end gap-3 md:grid-cols-2">
          {question.options.map((option, index) => {
            const isCorrect = reveal?.correctIndex === index;
            const count = reveal?.counts[index] ?? 0;
            return (
              <li
                key={index}
                className={cn(
                  'relative flex min-h-24 items-center gap-5 overflow-hidden rounded-sm px-6 py-4 text-[clamp(1.25rem,2vw,2rem)] font-semibold transition-colors duration-300',
                  reveal
                    ? isCorrect
                      ? 'bg-lime text-forest'
                      : 'bg-background text-ink-soft'
                    : 'bg-background',
                )}
              >
                {reveal ? (
                  <span
                    aria-hidden="true"
                    className={cn(
                      'absolute inset-y-0 left-0 transition-[width] duration-700 ease-out',
                      isCorrect ? 'bg-forest/15' : 'bg-surface-2',
                    )}
                    style={{ width: `${(count / answered) * 100}%` }}
                  />
                ) : null}
                <span
                  className={cn(
                    'relative grid size-14 shrink-0 place-items-center rounded-xs data text-2xl font-semibold',
                    isCorrect ? 'bg-forest text-lime' : 'bg-surface-2 text-foreground',
                  )}
                >
                  {isCorrect ? (
                    <Check className="size-8" aria-label={tc('correctAnswer')} />
                  ) : (
                    ANSWER_LETTERS[index]
                  )}
                </span>
                <span className="relative flex-1">
                  <MathText text={localize(option, locale)} />
                </span>
                {reveal ? (
                  <span className="relative data text-3xl font-semibold">{count}</span>
                ) : null}
              </li>
            );
          })}
        </ul>
      </div>
      {reveal ? (
        <aside className="flex flex-col gap-4 self-start rounded-sm bg-background p-6">
          <h2 className="title text-3xl">{t('round.standings')}</h2>
          <Leaderboard entries={snapshot.leaderboard} limit={8} large showLast />
        </aside>
      ) : null}
    </div>
  );
}
