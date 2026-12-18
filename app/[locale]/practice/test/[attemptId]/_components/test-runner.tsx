'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Sparkles, X, XCircle } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { MathText } from '@/components/math-text';
import { requestBadgeCheck } from '@/components/badge-celebration';
import { DailyLimitPaywall } from '@/components/practice/daily-limit-paywall';
import { DailyUsagePill } from '@/components/practice/daily-usage-pill';
import { LockedSolution } from '@/components/practice/locked-solution';
import { AnswerOption, type AnswerState } from '@/components/ui/answer-option';
import { AnimatedNumber } from '@/components/ui/animated-number';
import { CheckDraw } from '@/components/motion/check-draw';
import { useFlights } from '@/components/motion/fly-to';
import { SwapText } from '@/components/motion/swap-text';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { ApiRequestError } from '@/lib/client/api';
import { burstFrom } from '@/lib/client/confetti';
import { useHaptics } from '@/lib/haptics/context';
import { blur, exit, spring } from '@/lib/motion';
import { useApiFetch } from '@/lib/client/api-context';
import { ANSWER_LETTERS } from '@/lib/shared/constants';
import { localize } from '@/lib/shared/localized';
import type { AnswerResponse, AttemptState, PracticeQuestion } from '@/lib/shared/practice';
import { cn } from '@/lib/utils';
import { QuestionTimer } from './question-timer';
import { ReportDialog } from './report-dialog';
import { ResultsView } from './results-view';
import { SolutionText } from './solution-text';

function firstUnanswered(questions: PracticeQuestion[]): number {
  const index = questions.findIndex((question) => question.answer === null);
  return index === -1 ? questions.length : index;
}

function optionState(
  question: PracticeQuestion,
  index: number,
  selected: number | null,
): AnswerState {
  const answer = question.answer;
  if (!answer) return selected === index ? 'selected' : 'idle';
  if (index === answer.correctIndex) return 'correct';
  if (index === answer.selectedIndex) return 'wrong';
  return 'dimmed';
}

export function TestRunner({ initial }: { initial: AttemptState }) {
  const apiFetch = useApiFetch();
  const reduceMotion = useReducedMotion();
  const locale = useLocale();
  const t = useTranslations('test');
  const [questions, setQuestions] = useState(initial.questions);
  const [index, setIndex] = useState(() => firstUnanswered(initial.questions));
  const [selected, setSelected] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [counters, setCounters] = useState({
    correctCount: initial.correctCount,
    answeredCount: initial.answeredCount,
    xpEarned: initial.xpEarned,
  });
  const [usage, setUsage] = useState(initial.usage);
  // Resuming a test with no free questions left goes straight to the paywall.
  const [limitHit, setLimitHit] = useState(
    () =>
      initial.usage.remaining === 0 &&
      firstUnanswered(initial.questions) < initial.questions.length,
  );
  const shownAt = useRef(0);
  const haptics = useHaptics();
  // The XP counter in the header shows what has landed; earned points fly to it first.
  const [shownXp, setShownXp] = useState(initial.xpEarned);
  const xpCounter = useRef<HTMLSpanElement>(null);
  const optionNodes = useRef<(HTMLDivElement | null)[]>([]);
  const flights = useFlights();

  const total = questions.length;
  const finished = index >= total;
  const question = finished ? null : questions[index];
  const answered = question?.answer ?? null;
  const topicHref =
    initial.mode === 'MISTAKES'
      ? '/practice/mistakes'
      : initial.topic
        ? `/practice/${initial.topic.examSlug}/${initial.topic.subjectSlug}`
        : '/practice';

  useEffect(() => {
    shownAt.current = Date.now();
    setSelected(null);
  }, [index]);

  const submit = useCallback(
    async (choice: number | null) => {
      if (!question || question.answer || submitting) return;
      setSubmitting(true);
      try {
        const result = await apiFetch<AnswerResponse>(
          `/api/practice/attempts/${initial.id}/answers`,
          {
            method: 'POST',
            body: JSON.stringify({
              questionId: question.id,
              selectedIndex: choice,
              timeMs: Date.now() - shownAt.current,
            }),
          },
        );
        setQuestions((current) =>
          current.map((item) =>
            item.id === result.questionId ? { ...item, answer: result.answer } : item,
          ),
        );
        setCounters({
          correctCount: result.attempt.correctCount,
          answeredCount: result.attempt.answeredCount,
          xpEarned: result.attempt.xpEarned,
        });
        setUsage(result.usage);
        const earned = result.answer.xpAwarded;
        const pickedIndex = choice ?? result.answer.correctIndex;
        if (earned > 0) {
          flights.launch(optionNodes.current[pickedIndex], xpCounter.current, `+${earned} XP`, () =>
            setShownXp(result.attempt.xpEarned),
          );
        } else {
          setShownXp(result.attempt.xpEarned);
        }
        if (result.user.leveledUp) {
          toast.success(t('newLevel', { level: result.user.level }));
          haptics.notify('success');
          void burstFrom(xpCounter.current);
        }
        if (
          result.user.streak !== null &&
          result.user.streak >= 7 &&
          result.user.streak % 7 === 0
        ) {
          void burstFrom(optionNodes.current[pickedIndex]);
        }
        if (result.user.streak !== null) {
          toast.success(
            result.user.streak > 1
              ? t('streakGoing', { count: result.user.streak })
              : t('streakStarted'),
          );
        }
        if (result.user.newBadges > 0) requestBadgeCheck();
      } catch (error) {
        if (error instanceof ApiRequestError && error.code === 'DAILY_LIMIT') {
          setLimitHit(true);
        } else {
          toast.error(error instanceof ApiRequestError ? error.message : t('sendFailed'));
        }
      } finally {
        setSubmitting(false);
      }
    },
    [apiFetch, initial.id, question, submitting, t, flights, haptics],
  );

  const next = useCallback(() => setIndex((current) => current + 1), []);

  // Keyboard: 1–4 or A–D picks, Enter checks or moves on.
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (!question || limitHit || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest('input, textarea, [role="dialog"]')) return;
      const key = event.key.toUpperCase();
      const pick =
        ['1', '2', '3', '4'].indexOf(key) !== -1
          ? Number(key) - 1
          : ANSWER_LETTERS.indexOf(key as never);
      if (!question.answer && pick >= 0 && pick < question.options.length) {
        event.preventDefault();
        setSelected(pick);
      } else if (event.key === 'Enter' && !(target instanceof HTMLButtonElement)) {
        event.preventDefault();
        if (question.answer) next();
        else if (selected !== null) void submit(selected);
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [question, selected, submit, next, limitHit]);

  const headerProgress = useMemo(
    () => (finished ? total : counters.answeredCount),
    [finished, total, counters.answeredCount],
  );

  if (limitHit) {
    return (
      <div className="mx-auto w-full max-w-2xl px-4 py-10">
        <DailyLimitPaywall resetsAt={usage.resetsAt} backHref={topicHref} />
      </div>
    );
  }

  if (finished) {
    return (
      <ResultsView
        attemptId={initial.id}
        topic={initial.topic}
        mode={initial.mode}
        questions={questions}
        correctCount={counters.correctCount}
        xpEarned={counters.xpEarned}
        backHref={topicHref}
      />
    );
  }

  if (!question) return null;

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 border-b-2 border-edge bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-3xl items-center gap-3 px-4">
          <Button asChild variant="ghost" size="icon" aria-label={t('exit')}>
            <Link href={topicHref}>
              <X />
            </Link>
          </Button>
          <Progress
            value={headerProgress}
            max={total}
            className="flex-1"
            aria-label={t('progress', { total, done: headerProgress })}
          />
          <span
            ref={xpCounter}
            className="flex items-center gap-1 font-hand text-xl leading-none text-primary-ink"
            title="XP"
          >
            <Sparkles className="size-4" aria-hidden="true" />
            <AnimatedNumber value={shownXp} fromZero={false} />
          </span>
          {initial.timerEnabled && !answered ? (
            <QuestionTimer
              key={question.id}
              seconds={initial.secondsPerQuestion}
              running={!submitting}
              onExpire={() => void submit(null)}
            />
          ) : (
            <span className="min-w-12 text-right font-hand text-xl leading-none text-primary-ink tabular-nums">
              {Math.min(index + 1, total)}/{total}
            </span>
          )}
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 pt-6 pb-48">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-semibold text-ink-soft">
            {initial.mode === 'MISTAKES'
              ? t('mistakesMode')
              : initial.topic
                ? localize(initial.topic.title, locale)
                : t('test')}{' '}
            · {t('questionN', { n: index + 1 })}
          </p>
          <DailyUsagePill usage={usage} />
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.section
            key={question.id}
            data-test-sheet=""
            aria-labelledby={`q-${question.id}`}
            // The answered sheet slides off to the left into a blur; the next one comes in from
            // the right. Springs, so a fast "Next" turns the motion around instead of queueing.
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: 48, filter: blur.soft }}
            animate={{ opacity: 1, x: 0, filter: blur.none }}
            exit={
              reduceMotion
                ? { opacity: 0, transition: exit() }
                : { opacity: 0, x: -48, filter: blur.soft, transition: exit(0.28) }
            }
            transition={reduceMotion ? { duration: 0.2 } : spring.smooth}
            // The question sheet: a red margin with the question number written in it.
            className="bg-margin shadow-md relative rounded-card border border-border bg-card py-6 pr-4 pl-14 sm:py-8 sm:pr-8 sm:pl-16"
          >
            <span
              aria-hidden="true"
              // Right-aligned against the margin line; a two-digit number grows into the left edge.
              className="absolute top-6 left-0 flex w-10 justify-end font-hand text-3xl leading-none whitespace-nowrap text-error-ink sm:top-8"
            >
              {index + 1}.
            </span>
            {/* Printed in the body face: long questions and formulas read better than in Unbounded. */}
            <h1
              id={`q-${question.id}`}
              className="font-sans text-xl leading-snug font-bold tracking-normal text-pretty sm:text-2xl"
            >
              <MathText text={localize(question.text, locale)} />
            </h1>
            {question.imageUrl ? (
              // Admin-uploaded images from Supabase Storage; sizes are unknown up front.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={question.imageUrl}
                alt=""
                className="mt-4 max-h-72 rounded-[4px] border-2 border-edge bg-white object-contain"
              />
            ) : null}

            <div className="mt-6 flex flex-col gap-3" role="group" aria-label={t('options')}>
              {question.options.map((option, optionIndex) => (
                <motion.div
                  key={optionIndex}
                  ref={(node) => {
                    optionNodes.current[optionIndex] = node;
                  }}
                  // A, B, C, D are written in one after another (40 ms apart).
                  initial={reduceMotion ? false : { opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ ...spring.smooth, delay: 0.08 + optionIndex * 0.04 }}
                >
                  <AnswerOption
                    letter={ANSWER_LETTERS[optionIndex] ?? 'A'}
                    state={optionState(question, optionIndex, selected)}
                    disabled={submitting}
                    onSelect={() => setSelected(optionIndex)}
                  >
                    <MathText text={localize(option, locale)} />
                  </AnswerOption>
                </motion.div>
              ))}
            </div>

            {answered ? (
              <div className="mt-6 flex flex-col gap-4">
                {/* The teacher's note in red pen, then the full solution on ruled paper. */}
                <div className="rounded-[4px] border-l-4 border-check bg-error-soft/40 py-3 pr-4 pl-4">
                  <h2 className="font-hand text-xl leading-none font-semibold tracking-normal text-error-ink">
                    {t('explanation')}
                  </h2>
                  <div className="mt-2 text-base">
                    <SolutionText text={localize(answered.shortExplanation, locale)} />
                  </div>
                </div>
                {answered.fullSolution ? (
                  <div className="bg-lines rounded-[4px] border border-dashed border-border-strong/40 px-4 pt-2 pb-4">
                    <h2 className="font-hand text-xl leading-8 font-semibold tracking-normal text-primary-ink">
                      {t('fullSolution')}
                    </h2>
                    <div className="text-base leading-8">
                      <SolutionText text={localize(answered.fullSolution, locale)} />
                    </div>
                  </div>
                ) : answered.fullSolutionLocked ? (
                  <LockedSolution />
                ) : null}
                <div className="flex justify-center">
                  <ReportDialog questionId={question.id} />
                </div>
              </div>
            ) : null}
          </motion.section>
        </AnimatePresence>
      </main>

      <FooterBar
        answered={answered}
        canCheck={selected !== null}
        submitting={submitting}
        isLast={index === total - 1}
        onCheck={() => selected !== null && void submit(selected)}
        onNext={next}
      />
      {flights.layer}
    </div>
  );
}

function FooterBar({
  answered,
  canCheck,
  submitting,
  isLast,
  onCheck,
  onNext,
}: {
  answered: PracticeQuestion['answer'];
  canCheck: boolean;
  submitting: boolean;
  isLast: boolean;
  onCheck: () => void;
  onNext: () => void;
}) {
  const reduceMotion = useReducedMotion();
  const t = useTranslations('test');
  const tone = !answered ? 'neutral' : answered.isCorrect ? 'correct' : 'wrong';
  const nextLabel = isLast ? t('seeResult') : t('next');
  // The same button turns into "Next": move focus onto it so Enter keeps working.
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (answered) button.current?.focus();
  }, [answered]);

  return (
    <motion.div
      layout={!reduceMotion}
      className={cn(
        'fixed inset-x-0 bottom-0 z-30 border-t-2 pb-[max(env(safe-area-inset-bottom),1rem)] transition-colors duration-200',
        tone === 'neutral' && 'border-edge bg-background',
        tone === 'correct' && 'border-edge bg-success-soft',
        tone === 'wrong' && 'border-edge bg-error-soft',
      )}
    >
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-3 px-4 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <div aria-live="polite" className="min-h-0 sm:min-h-12">
          {answered ? (
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-3"
            >
              {answered.isCorrect ? (
                <CheckDraw className="text-success-ink" />
              ) : (
                <XCircle className="size-9 shrink-0 text-error-ink" aria-hidden="true" />
              )}
              <div>
                <p
                  className={cn(
                    // The verdict is written by hand, like a teacher's mark.
                    'font-hand text-[1.75rem] leading-none',
                    answered.isCorrect ? 'text-success-ink' : 'text-error-ink',
                  )}
                >
                  {answered.isCorrect
                    ? t('correct')
                    : answered.selectedIndex === null
                      ? t('timeUp')
                      : t('wrong')}
                </p>
                <p className="mt-1 flex items-center gap-1 text-sm font-bold text-foreground/80">
                  <Sparkles className="size-4" aria-hidden="true" />+{answered.xpAwarded} XP
                  {!answered.isCorrect ? (
                    <span className="font-semibold">
                      {' '}
                      · {t('rightAnswer', { letter: ANSWER_LETTERS[answered.correctIndex] ?? '' })}
                    </span>
                  ) : null}
                </p>
              </div>
            </motion.div>
          ) : (
            <p className="hidden text-sm text-ink-soft sm:block">
              {t.rich('keysHint', {
                kbd: (chunks) => <kbd className="font-bold">{chunks}</kbd>,
              })}
            </p>
          )}
        </div>
        {/* One button that changes its mind: Check → Checking… → Next. */}
        <Button
          size="lg"
          variant={answered ? (answered.isCorrect ? 'success' : 'primary') : 'primary'}
          disabled={!answered && !canCheck}
          aria-busy={submitting || undefined}
          onClick={answered ? onNext : submitting ? undefined : onCheck}
          className="sm:min-w-48"
          ref={button}
        >
          <SwapText>{answered ? nextLabel : submitting ? t('checking') : t('check')}</SwapText>
        </Button>
      </div>
    </motion.div>
  );
}
