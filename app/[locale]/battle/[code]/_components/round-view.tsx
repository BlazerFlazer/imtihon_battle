'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useFlights } from '@/components/motion/fly-to';
import { ScrambleText } from '@/components/motion/scramble-text';
import { SwapText } from '@/components/motion/swap-text';
import { duration, exit, spring } from '@/lib/motion';
import { Check, Clock, X } from '@/components/icons';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useRef } from 'react';
import { MathText } from '@/components/math-text';
import { AnswerOption, type AnswerState } from '@/components/ui/answer-option';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import type { BattlePhase, BattleSnapshot } from '@/lib/shared/battle';
import { ANSWER_LETTERS, BATTLE_REVEAL_MS, type Locale } from '@/lib/shared/constants';
import { formatNumber } from '@/lib/shared/format';
import { localize } from '@/lib/shared/localized';
import { cn } from '@/lib/utils';
import { useTelegramMainButton } from '@/lib/tma/main-button';
import { Leaderboard } from '../../_components/leaderboard';
import { TimerRing } from '../../_components/timer-ring';

function optionState(snapshot: BattleSnapshot, phase: BattlePhase, index: number): AnswerState {
  const mine = snapshot.myAnswer?.selectedIndex;
  if (phase !== 'reveal' || !snapshot.reveal) return mine === index ? 'selected' : 'idle';
  if (index === snapshot.reveal.correctIndex) return 'correct';
  if (index === mine) return 'wrong';
  return 'dimmed';
}

export function CountdownSplash({ snapshot, now }: { snapshot: BattleSnapshot; now: number }) {
  const reduceMotion = useReducedMotion();
  const t = useTranslations('battle.round');
  const question = snapshot.question;
  if (!question) return null;
  const left = Math.max(1, Math.ceil((Date.parse(question.startsAt) - now) / 1000));
  return (
    <div
      className="my-auto flex flex-col items-start gap-4 rounded-sm bg-background p-8 sm:p-12"
      role="status"
    >
      <p className="text-lg font-semibold text-ink-soft">
        {t('questionOf', { n: question.index + 1, total: question.total })}
      </p>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={left}
          // Each number drops in from above; the old one falls away faster.
          initial={reduceMotion ? { opacity: 0 } : { y: -32, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={
            reduceMotion ? { opacity: 0 } : { y: 32, opacity: 0, transition: exit(duration.fast) }
          }
          transition={reduceMotion ? { duration: duration.base } : spring.bouncy}
          className="block title text-[9rem] leading-[0.85] text-lime sm:text-[12rem]"
        >
          {left}
        </motion.span>
      </AnimatePresence>
      {/* "Get ready!" decodes out of noise for each new question. */}
      <p className="title text-3xl">
        <ScrambleText key={question.index} text={t('ready')} durationMs={520} />
      </p>
    </div>
  );
}

interface RoundViewProps {
  snapshot: BattleSnapshot;
  phase: 'question' | 'reveal';
  now: number;
  locale: Locale;
  meId: string;
  onAnswer: (index: number) => void;
  onNext: () => void;
}

export function RoundView({
  snapshot,
  phase,
  now,
  locale,
  meId,
  onAnswer,
  onNext,
}: RoundViewProps) {
  const t = useTranslations('battle.round');
  const question = snapshot.question;
  const canAnswer =
    question !== null &&
    snapshot.isPlayer &&
    phase === 'question' &&
    snapshot.myAnswer === null &&
    now < Date.parse(question.deadline);
  const optionCount = question?.options.length ?? 0;

  // Keyboard: 1–4 or A–D answers, the same keys as in practice tests.
  useEffect(() => {
    if (!canAnswer) return;
    function onKey(event: KeyboardEvent) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest('input, textarea, [role="dialog"]')) return;
      const key = event.key.toUpperCase();
      const pick =
        ['1', '2', '3', '4'].indexOf(key) !== -1
          ? Number(key) - 1
          : ANSWER_LETTERS.indexOf(key as never);
      if (pick >= 0 && pick < optionCount) {
        event.preventDefault();
        onAnswer(pick);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [canAnswer, optionCount, onAnswer]);

  // While the answer is shown, the host moves on with Telegram's own bottom button.
  const hostNext =
    question !== null && snapshot.isHost && phase === 'reveal' && snapshot.reveal !== null;
  const lastQuestion = question !== null && question.index + 1 >= question.total;
  const nativeNext = useTelegramMainButton(
    hostNext
      ? {
          text: lastQuestion ? t('showResults') : t('nextQuestion'),
          enabled: true,
          onClick: onNext,
        }
      : null,
  );

  if (!question) return null;
  const revealed = phase === 'reveal' && snapshot.reveal !== null;
  const total = snapshot.players.length;
  const me = snapshot.leaderboard.find((entry) => entry.userId === meId);
  const isLast = question.index + 1 >= question.total;
  const revealLeft = snapshot.revealedAt
    ? Math.max(0, Date.parse(snapshot.revealedAt) + BATTLE_REVEAL_MS - now)
    : BATTLE_REVEAL_MS;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-4 rounded-sm bg-background p-4">
        <div className="min-w-0 flex-1">
          <p className="data text-lg font-semibold">
            {question.index + 1}/{question.total}
          </p>
          <Progress
            value={question.index + (revealed ? 1 : 0)}
            max={question.total}
            className="mt-2 h-2"
            aria-label={t('progress')}
          />
          <p className="mt-2 text-sm text-ink-soft" aria-live="polite">
            {t('answered', { count: snapshot.answerCount, total })}
          </p>
        </div>
        {revealed ? (
          <span
            className="grid size-16 shrink-0 place-items-center rounded-full border-2 border-border text-ink-soft"
            aria-label={t('timeUp')}
          >
            <Clock className="size-7" />
          </span>
        ) : (
          <TimerRing startsAt={question.startsAt} deadline={question.deadline} now={now} />
        )}
      </div>

      <section className="rounded-sm bg-background p-4 sm:p-6">
        <h2 className="font-sans text-xl leading-snug font-semibold tracking-normal text-pretty normal-case sm:text-[1.75rem]">
          <MathText text={localize(question.text, locale)} />
        </h2>
        {question.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- question images come from storage with unknown sizes
          <img
            src={question.imageUrl}
            alt=""
            className="mt-4 max-h-72 w-full rounded-xs bg-white object-contain"
          />
        ) : null}
      </section>

      <div className="grid gap-2 sm:grid-cols-2">
        {question.options.map((option, index) => {
          const count = snapshot.reveal?.counts[index] ?? 0;
          return (
            <AnswerOption
              key={index}
              letter={ANSWER_LETTERS[index] ?? 'A'}
              state={optionState(snapshot, phase, index)}
              disabled={!canAnswer}
              onSelect={() => onAnswer(index)}
            >
              <span className="flex items-center gap-3">
                <span className="flex-1">
                  <MathText text={localize(option, locale)} />
                </span>
                {revealed ? (
                  <span
                    className="rounded-xs border-2 border-current px-2 py-0.5 data text-sm font-semibold"
                    aria-label={t('picked', { count })}
                  >
                    {count}
                  </span>
                ) : null}
              </span>
            </AnswerOption>
          );
        })}
      </div>

      {!revealed && snapshot.isPlayer ? (
        <p className="rounded-sm bg-background px-4 py-3 font-semibold" role="status">
          <SwapText>{snapshot.myAnswer ? t('accepted') : t('faster')}</SwapText>
        </p>
      ) : null}

      {revealed ? (
        <>
          {snapshot.isPlayer ? (
            <MyResult points={me?.lastPoints ?? null} correct={me?.lastCorrect ?? null} />
          ) : null}
          {snapshot.reveal?.explanation ? (
            <p className="rounded-sm bg-background px-4 py-3">
              <span className="font-semibold">{t('explanation')}</span>
              {localize(snapshot.reveal.explanation, locale)}
            </p>
          ) : null}
          <section aria-labelledby="round-board" className="rounded-sm bg-background p-4 sm:p-6">
            <h2 id="round-board" className="mb-4 title text-2xl">
              {t('standings')}
            </h2>
            <Leaderboard entries={snapshot.leaderboard} meId={meId} limit={5} showLast />
          </section>
          <div className="flex flex-col gap-3 rounded-sm bg-background p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-ink-soft" role="status">
              {t(isLast ? 'finalIn' : 'nextIn', { seconds: Math.ceil(revealLeft / 1000) })}
            </p>
            {snapshot.isHost && !nativeNext ? (
              <Button size="lg" onClick={onNext}>
                {isLast ? t('showResults') : t('nextQuestion')}
              </Button>
            ) : null}
          </div>
        </>
      ) : null}
    </div>
  );
}

function MyResult({ points, correct }: { points: number | null; correct: boolean | null }) {
  const reduceMotion = useReducedMotion();
  const t = useTranslations('battle.round');
  const locale = useLocale();
  const flights = useFlights();
  const verdict = useRef<HTMLParagraphElement>(null);
  const { launch } = flights;
  // The points fly from the verdict to my score in the standings below.
  useEffect(() => {
    if (correct !== true || !points) return;
    const timer = setTimeout(() => {
      const target = document.querySelector('[data-score-me]');
      if (verdict.current && target) {
        launch(verdict.current, target, `+${formatNumber(points, locale)}`, () => undefined);
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [correct, points, locale, launch]);
  const tone =
    correct === true
      ? 'bg-success text-success-foreground'
      : correct === false
        ? 'bg-error-strong text-white'
        : 'bg-background text-ink-soft';
  return (
    <>
      {flights.layer}
      <motion.p
        ref={verdict}
        initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={reduceMotion ? { duration: duration.base } : spring.bouncy}
        className={cn('flex items-center gap-3 rounded-sm px-4 py-4 title text-3xl', tone)}
        role="status"
      >
        {correct === true ? (
          <>
            <Check className="size-8" />
            {t('correct', { points: formatNumber(points ?? 0, locale) })}
          </>
        ) : correct === false ? (
          <>
            <X className="size-8" />
            {t('wrong')}
          </>
        ) : (
          <>
            <Clock className="size-7" />
            {t('noAnswer')}
          </>
        )}
      </motion.p>
    </>
  );
}
