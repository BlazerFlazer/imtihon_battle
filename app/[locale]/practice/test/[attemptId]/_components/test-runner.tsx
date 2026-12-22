'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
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
import { useFlights } from '@/components/motion/fly-to';
import { SwapText } from '@/components/motion/swap-text';
import { Check, X } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { ApiRequestError } from '@/lib/client/api';
import { burstFrom } from '@/lib/client/confetti';
import { playSound } from '@/lib/client/sound';
import { useTelegramMainButton } from '@/lib/tma/main-button';
import { blur, exit, spring } from '@/lib/motion';
import { useApiFetch } from '@/lib/client/api-context';
import { ANSWER_LETTERS } from '@/lib/shared/constants';
import { localize } from '@/lib/shared/localized';
import type { AnswerResponse, AttemptState, PracticeQuestion } from '@/lib/shared/practice';
import { cn } from '@/lib/utils';
import { QuestionTimer } from './question-timer';
import { ReportDialog } from './report-dialog';
import { celebrateLevel } from '@/components/moments/moments';
import { AnswerCrowd } from './answer-crowd';
import { QuestionRating } from '@/components/question-rating';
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
        // Mashʼal in the Mini App header flares with every answer.
        window.dispatchEvent(
          new CustomEvent('ib:answered', { detail: { streak: result.user.streak } }),
        );
        playSound(result.answer.isCorrect ? 'correct' : 'wrong');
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
          celebrateLevel(result.user.level, result.user.xp);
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
        // A badge, a title or (after the first finished test) the newcomer gift may be waiting.
        if (result.user.newBadges > 0 || result.attempt.finished) requestBadgeCheck();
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
    [apiFetch, initial.id, question, submitting, t, flights],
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
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-background">
        <div className="mx-auto flex h-16 w-full max-w-3xl items-center gap-4 px-4">
          <Button asChild variant="ghost" size="icon" aria-label={t('exit')} className="-ml-3">
            <Link href={topicHref}>
              <X />
            </Link>
          </Button>
          {/* One segment per question: green right, fuchsia wrong, ink for the current one. */}
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={headerProgress}
            aria-label={t('progress', { total, done: headerProgress })}
            className="flex flex-1 gap-1"
          >
            {questions.map((item, itemIndex) => (
              <span
                key={item.id}
                className={cn(
                  'h-2 flex-1 rounded-[1px] transition-colors duration-200',
                  item.answer
                    ? item.answer.isCorrect
                      ? 'bg-success'
                      : 'bg-error-strong'
                    : itemIndex === index
                      ? 'bg-foreground'
                      : 'bg-border',
                )}
              />
            ))}
          </div>
          <span ref={xpCounter} className="data text-sm font-semibold whitespace-nowrap">
            <AnimatedNumber value={shownXp} fromZero={false} /> XP
          </span>
          {initial.timerEnabled && !answered ? (
            <QuestionTimer
              key={question.id}
              seconds={initial.secondsPerQuestion}
              running={!submitting}
              onExpire={() => void submit(null)}
            />
          ) : null}
        </div>
      </header>

      <main
        id="main"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 pt-8 pb-48"
      >
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1 text-sm text-ink-soft">
            <span className="font-semibold text-foreground">
              {initial.mode === 'MISTAKES'
                ? t('mistakesMode')
                : initial.topic
                  ? localize(initial.topic.title, locale)
                  : t('test')}
            </span>
            <span className="data">
              {index + 1}/{total}
            </span>
          </p>
          <DailyUsagePill usage={usage} />
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.section
            key={question.id}
            data-test-sheet=""
            aria-labelledby={`q-${question.id}`}
            // The answered question slides off to the left; the next one comes in from the right.
            // Springs, so a fast "Next" turns the motion around instead of queueing.
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: 32, filter: blur.soft }}
            animate={{ opacity: 1, x: 0, filter: blur.none }}
            exit={
              reduceMotion
                ? { opacity: 0, transition: exit() }
                : { opacity: 0, x: -32, filter: blur.soft, transition: exit(0.24) }
            }
            transition={reduceMotion ? { duration: 0.2 } : spring.smooth}
            className="relative bg-background"
          >
            <h1
              id={`q-${question.id}`}
              className="font-sans text-xl leading-snug font-semibold tracking-normal text-pretty normal-case sm:text-[1.75rem]"
            >
              <MathText text={localize(question.text, locale)} />
            </h1>
            {question.imageUrl ? (
              // Admin-uploaded images from Supabase Storage; sizes are unknown up front.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={question.imageUrl}
                alt=""
                className="mt-6 max-h-72 rounded-sm border border-border bg-white object-contain"
              />
            ) : null}

            <div className="mt-8 flex flex-col gap-3" role="group" aria-label={t('options')}>
              {question.options.map((option, optionIndex) => (
                <motion.div
                  key={optionIndex}
                  ref={(node) => {
                    optionNodes.current[optionIndex] = node;
                  }}
                  // A, B, C, D come in one after another (40 ms apart).
                  initial={reduceMotion ? false : { opacity: 0, x: 12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ ...spring.smooth, delay: 0.06 + optionIndex * 0.04 }}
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
              <div className="mt-10 flex flex-col gap-8">
                <AnswerCrowd key={question.id} questionId={question.id} />
                <section className="border-t-2 border-border-strong pt-4">
                  <h2 className="title text-xl">{t('explanation')}</h2>
                  <div className="mt-2 text-base">
                    <SolutionText text={localize(answered.shortExplanation, locale)} />
                  </div>
                </section>
                {answered.fullSolution ? (
                  <section className="border-t-2 border-border-strong pt-4">
                    <h2 className="title text-xl">{t('fullSolution')}</h2>
                    <div className="mt-2 text-base leading-7">
                      <SolutionText text={localize(answered.fullSolution, locale)} />
                    </div>
                  </section>
                ) : answered.fullSolutionLocked ? (
                  <LockedSolution />
                ) : null}
                <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-4">
                  <QuestionRating key={question.id} questionId={question.id} />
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
  // In the Mini App the same action sits on Telegram's own bottom button instead.
  const native = useTelegramMainButton({
    text: answered ? nextLabel : t('check'),
    enabled: Boolean(answered) || canCheck,
    loading: submitting,
    onClick: answered ? onNext : onCheck,
  });

  return (
    <motion.div
      layout={!reduceMotion}
      className={cn(
        'fixed inset-x-0 bottom-0 z-30 border-t pb-[max(env(safe-area-inset-bottom),1rem)] transition-colors duration-200',
        tone === 'neutral' && 'border-border bg-background text-foreground',
        tone === 'correct' && 'border-success bg-success text-success-foreground',
        tone === 'wrong' && 'border-error-ink bg-error-soft text-foreground',
      )}
    >
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 pt-4 sm:flex-row sm:items-center sm:justify-between">
        <div aria-live="polite" className="min-h-0 sm:min-h-12">
          {answered ? (
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={spring.snappy}
              className="flex items-center gap-4"
            >
              <motion.span
                initial={reduceMotion ? false : { scale: 0.6 }}
                animate={{ scale: 1 }}
                transition={spring.bouncy}
                className={cn(
                  'grid size-10 shrink-0 place-items-center rounded-xs',
                  answered.isCorrect ? 'bg-white text-success' : 'bg-error-strong text-white',
                )}
              >
                {answered.isCorrect ? <Check className="size-6" /> : <X className="size-6" />}
              </motion.span>
              <div>
                <p className="title text-3xl leading-none">
                  {answered.isCorrect
                    ? t('correct')
                    : answered.selectedIndex === null
                      ? t('timeUp')
                      : t('wrong')}
                </p>
                <p className="mt-1 flex flex-wrap gap-x-4 text-sm font-semibold">
                  <span className="data">+{answered.xpAwarded} XP</span>
                  {!answered.isCorrect ? (
                    <span>
                      {t('rightAnswer', { letter: ANSWER_LETTERS[answered.correctIndex] ?? '' })}
                    </span>
                  ) : null}
                </p>
              </div>
            </motion.div>
          ) : (
            <p className="hidden text-sm text-ink-soft sm:block">
              {t.rich('keysHint', {
                kbd: (chunks) => (
                  <kbd className="rounded-xs border border-border-strong px-1 data text-foreground">
                    {chunks}
                  </kbd>
                ),
              })}
            </p>
          )}
        </div>
        {/* One button that changes its mind: Check, Checking, Next. */}
        {native ? null : (
          <Button
            size="lg"
            disabled={!answered && !canCheck}
            aria-busy={submitting || undefined}
            onClick={answered ? onNext : submitting ? undefined : onCheck}
            className={cn(
              'sm:min-w-48',
              // On a dark Telegram theme the "correct" bar is lime itself: the button turns forest.
              tone === 'correct' &&
                'dark:border-forest dark:bg-forest dark:text-lime dark:not-disabled:hover:bg-forest',
            )}
            ref={button}
          >
            <SwapText>{answered ? nextLabel : submitting ? t('checking') : t('check')}</SwapText>
          </Button>
        )}
      </div>
    </motion.div>
  );
}
