'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, Maximize, Minimize, Play, SkipForward, Users } from 'lucide-react';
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

const letterTones = ['bg-primary', 'bg-[#f59e0b]', 'bg-[#10b981]', 'bg-[#ec4899]'] as const;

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

  return (
    <div className="dark min-h-dvh bg-background text-foreground">
      <div className="flex min-h-dvh flex-col gap-6 p-6 lg:p-10">
        <header className="flex items-center gap-4">
          <span className="text-xl font-extrabold">Imtihon Battle</span>
          <span className="rounded-full bg-muted px-4 py-1.5 text-lg font-bold tabular-nums">
            Kod: {formatBattleCode(snapshot.code)}
          </span>
          <span className="ml-auto inline-flex items-center gap-2 text-lg font-bold tabular-nums">
            <Users className="size-5" aria-hidden="true" />
            {snapshot.players.length}
          </span>
          <span
            className={cn(
              'size-3 rounded-full',
              connection === 'live' ? 'bg-success' : 'animate-pulse bg-warning',
            )}
            role="status"
            aria-label={connection === 'live' ? 'Ulangan' : 'Ulanmoqda'}
          />
          <Button
            variant="ghost"
            size="icon"
            onClick={fullscreen.toggle}
            aria-label={fullscreen.active ? 'Toʻliq ekrandan chiqish' : 'Toʻliq ekran'}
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
              <h1 className="text-[3.5rem] leading-none font-extrabold">Gʻoliblar</h1>
              <Podium entries={snapshot.leaderboard} large />
              <Leaderboard
                entries={snapshot.leaderboard.slice(3)}
                limit={7}
                large
                className="w-full max-w-3xl"
              />
            </div>
          ) : (
            <p className="m-auto text-[2.5rem] leading-tight font-extrabold text-muted-foreground">
              Battle bekor qilindi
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
  return (
    <div className="flex flex-1 flex-col gap-8">
      <div className="grid flex-1 items-center gap-10 lg:grid-cols-[1fr_auto]">
        <div>
          <p className="text-3xl font-bold text-muted-foreground">
            {localize(snapshot.subjectTitle, locale)}
            {snapshot.topicTitle ? ` · ${localize(snapshot.topicTitle, locale)}` : ''} ·{' '}
            {snapshot.questionCount} ta savol
          </p>
          <h1 className="mt-4 text-[clamp(2.5rem,5vw,4.5rem)] leading-tight font-extrabold">
            Telefoningizda oching
          </h1>
          <p className="mt-2 text-[clamp(1.5rem,2.6vw,2.5rem)] font-bold break-all text-primary">
            {joinUrl}
          </p>
          <p className="mt-8 text-2xl font-bold text-muted-foreground">yoki kodni kiriting</p>
          <p className="text-[clamp(5rem,12vw,10rem)] leading-none font-extrabold tracking-wider tabular-nums">
            {formatBattleCode(snapshot.code)}
          </p>
        </div>
        <QrCode
          qr={qr}
          label={`Qoʻshilish havolasi: ${joinUrl}`}
          className="size-[min(42vh,30vw)] justify-self-center p-5"
        />
      </div>
      <div className="flex items-end gap-6">
        <ul className="flex min-h-16 flex-1 flex-wrap gap-3" aria-label="Oʻyinchilar">
          <AnimatePresence initial={false}>
            {snapshot.players.map((player) => (
              <motion.li
                key={player.userId}
                initial={reduceMotion ? false : { opacity: 0, scale: 0.5, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.5 }}
                transition={{ type: 'spring', stiffness: 400, damping: 24 }}
                className="flex items-center gap-2 rounded-full bg-muted py-1.5 pr-5 pl-1.5 text-xl font-bold"
              >
                <Avatar name={player.name} src={player.photoUrl} size="md" pro={player.isPro} />
                {player.name}
              </motion.li>
            ))}
          </AnimatePresence>
          {snapshot.players.length === 0 ? (
            <li className="text-2xl font-semibold text-muted-foreground">
              Oʻyinchilarni kutyapmiz…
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
            Boshlash
          </Button>
        ) : null}
      </div>
    </div>
  );
}

function ScreenCountdown({ snapshot, now }: { snapshot: BattleSnapshot; now: number }) {
  const question = snapshot.question;
  if (!question) return null;
  const left = Math.max(1, Math.ceil((Date.parse(question.startsAt) - now) / 1000));
  return (
    <div className="m-auto flex flex-col items-center gap-6 text-center">
      <p className="text-[2.5rem] leading-tight font-bold text-muted-foreground">
        {question.index + 1}-savol · {question.total} tadan
      </p>
      <span className="grid size-64 place-items-center rounded-full bg-gradient-primary text-[9rem] leading-none font-extrabold text-primary-foreground tabular-nums">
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
          <p className="text-3xl font-bold text-muted-foreground tabular-nums">
            {question.index + 1} / {question.total}
          </p>
          <p className="text-3xl font-bold tabular-nums">
            {snapshot.answerCount} / {snapshot.players.length} javob
          </p>
          <div className="ml-auto">
            {reveal ? (
              snapshot.isHost ? (
                <Button size="lg" rightIcon={<SkipForward />} onClick={onNext}>
                  Keyingisi ({Math.ceil(revealLeft / 1000)})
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
        <h1 className="text-[clamp(2rem,3.6vw,3.75rem)] leading-tight font-extrabold text-balance">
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
                  'relative flex min-h-24 items-center gap-5 overflow-hidden rounded-card border-2 px-6 py-4 text-[clamp(1.25rem,2vw,2rem)] font-bold transition-opacity duration-300',
                  reveal
                    ? isCorrect
                      ? 'border-success bg-success-soft'
                      : 'border-border bg-card opacity-45'
                    : 'border-border-strong bg-card',
                )}
              >
                {reveal ? (
                  <span
                    aria-hidden="true"
                    className={cn(
                      'absolute inset-y-0 left-0 transition-[width] duration-700 ease-out',
                      isCorrect ? 'bg-success/20' : 'bg-muted',
                    )}
                    style={{ width: `${(count / answered) * 100}%` }}
                  />
                ) : null}
                <span
                  className={cn(
                    'relative grid size-14 shrink-0 place-items-center rounded-full text-2xl font-extrabold text-white',
                    isCorrect ? 'bg-success' : letterTones[index],
                  )}
                >
                  {isCorrect ? (
                    <Check className="size-8" strokeWidth={3} aria-label="Toʻgʻri javob" />
                  ) : (
                    ANSWER_LETTERS[index]
                  )}
                </span>
                <span className="relative flex-1">
                  <MathText text={localize(option, locale)} />
                </span>
                {reveal ? (
                  <span className="relative text-3xl font-extrabold tabular-nums">{count}</span>
                ) : null}
              </li>
            );
          })}
        </ul>
      </div>
      {reveal ? (
        <aside className="flex flex-col gap-4">
          <h2 className="text-3xl font-extrabold">Reyting</h2>
          <Leaderboard entries={snapshot.leaderboard} limit={8} large showLast />
        </aside>
      ) : null}
    </div>
  );
}
