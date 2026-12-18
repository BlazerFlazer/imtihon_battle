'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CheckDraw } from '@/components/motion/check-draw';
import { useFlights } from '@/components/motion/fly-to';
import { ScrambleText } from '@/components/motion/scramble-text';
import { SwapText } from '@/components/motion/swap-text';
import { blur, duration, exit, spring } from '@/lib/motion';
import { Clock, SkipForward, X } from 'lucide-react';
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
      className="flex flex-1 flex-col items-center justify-center gap-4 py-16 text-center"
      role="status"
    >
      <p className="font-hand text-2xl leading-none text-primary-ink">
        {t('questionOf', { n: question.index + 1, total: question.total })}
      </p>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={left}
          // Each number is stamped down out of a blur; the old one sinks away faster.
          initial={reduceMotion ? { opacity: 0 } : { scale: 1.6, opacity: 0, filter: blur.strong }}
          animate={{ scale: 1, opacity: 1, filter: blur.none }}
          exit={
            reduceMotion
              ? { opacity: 0 }
              : { scale: 0.6, opacity: 0, filter: blur.soft, transition: exit(duration.slow) }
          }
          transition={reduceMotion ? { duration: duration.base } : spring.bouncy}
          // A big stamp on the heat map.
          className="grid size-32 -rotate-3 place-items-center rounded-[14px] border-2 border-edge bg-thermal font-display text-[4rem] leading-none text-[#1c2340] tabular-nums shadow-[4px_5px_0_var(--edge)] dark:text-foreground"
        >
          {left}
        </motion.span>
      </AnimatePresence>
      {/* "Get ready!" decodes out of noise for each new question. */}
      <p className="font-display text-lg">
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
  if (!question) return null;
  const revealed = phase === 'reveal' && snapshot.reveal !== null;
  const canAnswer =
    snapshot.isPlayer &&
    phase === 'question' &&
    snapshot.myAnswer === null &&
    now < Date.parse(question.deadline);
  const total = snapshot.players.length;
  const me = snapshot.leaderboard.find((entry) => entry.userId === meId);
  const isLast = question.index + 1 >= question.total;
  const revealLeft = snapshot.revealedAt
    ? Math.max(0, Date.parse(snapshot.revealedAt) + BATTLE_REVEAL_MS - now)
    : BATTLE_REVEAL_MS;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-4">
        <div className="min-w-0 flex-1">
          <p className="font-hand text-xl leading-none text-primary-ink">
            {t('progressLabel', { n: question.index + 1, total: question.total })}
          </p>
          <Progress
            value={question.index + (revealed ? 1 : 0)}
            max={question.total}
            className="mt-2 h-2"
            aria-label={t('progress')}
          />
          <p className="mt-2 text-sm font-semibold text-ink-soft tabular-nums" aria-live="polite">
            {t('answered', { count: snapshot.answerCount, total })}
          </p>
        </div>
        {revealed ? (
          <span
            className="grid size-16 shrink-0 place-items-center rounded-full border-2 border-dashed border-border-strong/50 text-ink-soft"
            aria-label={t('timeUp')}
          >
            <Clock className="size-7" aria-hidden="true" />
          </span>
        ) : (
          <TimerRing startsAt={question.startsAt} deadline={question.deadline} now={now} />
        )}
      </div>

      {/* The same exam sheet as in practice: the question number sits in the red margin. */}
      <section className="relative rounded-card border-2 border-edge bg-card bg-margin py-5 pr-4 pl-14 shadow-(--elev-sticker) sm:py-6 sm:pr-6 sm:pl-16">
        <span
          aria-hidden="true"
          className="absolute top-4 left-0 flex w-10 justify-end font-hand text-3xl leading-none whitespace-nowrap text-error-ink sm:top-5 sm:w-11"
        >
          {question.index + 1}.
        </span>
        <h2 className="font-sans text-xl leading-snug font-bold text-pretty sm:text-2xl">
          <MathText text={localize(question.text, locale)} />
        </h2>
        {question.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- question images come from storage with unknown sizes
          <img
            src={question.imageUrl}
            alt=""
            className="mt-4 max-h-72 w-full rounded-field object-contain"
          />
        ) : null}
      </section>

      <div className="grid gap-3 sm:grid-cols-2">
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
                    className="rounded-[6px] border-2 border-current/30 bg-background/70 px-2 py-0.5 font-display text-sm tabular-nums"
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
        <p className="text-center font-hand text-xl leading-snug text-primary-ink" role="status">
          <SwapText>{snapshot.myAnswer ? t('accepted') : t('faster')}</SwapText>
        </p>
      ) : null}

      {revealed ? (
        <>
          {snapshot.isPlayer ? (
            <MyResult points={me?.lastPoints ?? null} correct={me?.lastCorrect ?? null} />
          ) : null}
          {snapshot.reveal?.explanation ? (
            <p className="rounded-field border-l-4 border-check bg-error-soft/40 px-4 py-3 text-sm">
              <span className="font-bold">{t('explanation')}</span>
              {localize(snapshot.reveal.explanation, locale)}
            </p>
          ) : null}
          <section aria-labelledby="round-board">
            <h2 id="round-board" className="mb-3 text-lg">
              {t('standings')}
            </h2>
            <Leaderboard entries={snapshot.leaderboard} meId={meId} limit={5} showLast />
          </section>
          <div className="flex flex-col items-center gap-3">
            {snapshot.isHost ? (
              <Button
                size="lg"
                fullWidth
                className="sm:w-auto"
                rightIcon={<SkipForward />}
                onClick={onNext}
              >
                {isLast ? t('showResults') : t('nextQuestion')}
              </Button>
            ) : null}
            <p className="text-sm font-semibold text-ink-soft tabular-nums" role="status">
              {t(isLast ? 'finalIn' : 'nextIn', { seconds: Math.ceil(revealLeft / 1000) })}
            </p>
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
      ? 'border-ok bg-success-soft text-success-ink'
      : correct === false
        ? 'border-check bg-error-soft text-error-ink'
        : 'border-dashed border-border-strong/50 text-ink-soft';
  return (
    <>
      {flights.layer}
      <motion.p
        ref={verdict}
        initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 12, filter: blur.soft }}
        animate={{ opacity: 1, y: 0, filter: blur.none }}
        transition={reduceMotion ? { duration: duration.base } : spring.smooth}
        className={cn(
          // The verdict, written in the margin by the examiner's pen.
          'flex items-center justify-center gap-2 rounded-card border-2 px-4 py-2.5 font-hand text-[1.75rem] leading-none',
          tone,
        )}
        role="status"
      >
        {correct === true ? (
          <>
            <CheckDraw size="sm" className="size-7" />
            {t('correct', { points: formatNumber(points ?? 0, locale) })}
          </>
        ) : correct === false ? (
          <>
            <X className="size-7" strokeWidth={3} aria-hidden="true" />
            {t('wrong')}
          </>
        ) : (
          <>
            <Clock className="size-6" aria-hidden="true" />
            {t('noAnswer')}
          </>
        )}
      </motion.p>
    </>
  );
}
