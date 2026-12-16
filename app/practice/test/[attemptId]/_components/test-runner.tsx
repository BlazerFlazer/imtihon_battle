'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, Sparkles, X, XCircle } from 'lucide-react';
import type { Route } from 'next';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import { MathText } from '@/components/math-text';
import { requestBadgeCheck } from '@/components/badge-celebration';
import { DailyLimitPaywall } from '@/components/practice/daily-limit-paywall';
import { DailyUsagePill } from '@/components/practice/daily-usage-pill';
import { LockedSolution } from '@/components/practice/locked-solution';
import { AnswerOption, type AnswerState } from '@/components/ui/answer-option';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { ApiRequestError } from '@/lib/client/api';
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
  const locale = initial.locale;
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

  const total = questions.length;
  const finished = index >= total;
  const question = finished ? null : questions[index];
  const answered = question?.answer ?? null;
  const topicHref = (
    initial.mode === 'MISTAKES'
      ? '/practice/mistakes'
      : initial.topic
        ? `/practice/${initial.topic.examSlug}/${initial.topic.subjectSlug}`
        : '/practice'
  ) as Route;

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
        if (result.user.leveledUp) toast.success(`Yangi daraja: ${result.user.level}!`);
        if (result.user.streak !== null) {
          toast.success(
            result.user.streak > 1
              ? `Seriya davom etmoqda: ${result.user.streak} kun ketma-ket!`
              : 'Bugungi kun hisoblandi. Seriya boshlandi!',
          );
        }
        if (result.user.newBadges > 0) requestBadgeCheck();
      } catch (error) {
        if (error instanceof ApiRequestError && error.code === 'DAILY_LIMIT') {
          setLimitHit(true);
        } else {
          toast.error(
            error instanceof ApiRequestError ? error.message : 'Javob yuborilmadi. Qayta urining.',
          );
        }
      } finally {
        setSubmitting(false);
      }
    },
    [apiFetch, initial.id, question, submitting],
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
        locale={locale}
        backHref={topicHref}
      />
    );
  }

  if (!question) return null;

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-3xl items-center gap-3 px-4">
          <Button asChild variant="ghost" size="icon" aria-label="Testdan chiqish">
            <Link href={topicHref}>
              <X />
            </Link>
          </Button>
          <Progress
            value={headerProgress}
            max={total}
            className="flex-1"
            aria-label={`${total} tadan ${headerProgress} ta savol yechildi`}
          />
          {initial.timerEnabled && !answered ? (
            <QuestionTimer
              key={question.id}
              seconds={initial.secondsPerQuestion}
              running={!submitting}
              onExpire={() => void submit(null)}
            />
          ) : (
            <span className="min-w-12 text-right text-sm font-bold text-muted-foreground tabular-nums">
              {Math.min(index + 1, total)}/{total}
            </span>
          )}
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 pt-6 pb-48">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-semibold text-muted-foreground">
            {initial.mode === 'MISTAKES'
              ? 'Xatolar ustida ishlash'
              : initial.topic
                ? localize(initial.topic.title, locale)
                : 'Test'}{' '}
            · {index + 1}-savol
          </p>
          <DailyUsagePill usage={usage} />
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.section
            key={question.id}
            aria-labelledby={`q-${question.id}`}
            initial={reduceMotion ? false : { opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -24 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
          >
            <h1
              id={`q-${question.id}`}
              className="text-xl leading-snug font-extrabold text-pretty sm:text-2xl"
            >
              <MathText text={localize(question.text, locale)} />
            </h1>
            {question.imageUrl ? (
              // Admin-uploaded images from Supabase Storage; sizes are unknown up front.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={question.imageUrl}
                alt=""
                className="mt-4 max-h-72 rounded-card border border-border object-contain"
              />
            ) : null}

            <div className="mt-6 flex flex-col gap-3" role="group" aria-label="Javob variantlari">
              {question.options.map((option, optionIndex) => (
                <AnswerOption
                  key={optionIndex}
                  letter={ANSWER_LETTERS[optionIndex] ?? 'A'}
                  state={optionState(question, optionIndex, selected)}
                  disabled={submitting}
                  onSelect={() => setSelected(optionIndex)}
                >
                  <MathText text={localize(option, locale)} />
                </AnswerOption>
              ))}
            </div>

            {answered ? (
              <div className="mt-6 flex flex-col gap-4">
                <div className="rounded-card border border-border bg-card p-5">
                  <h2 className="text-sm font-extrabold text-muted-foreground">Izoh</h2>
                  <div className="mt-2 text-base">
                    <SolutionText text={localize(answered.shortExplanation, locale)} />
                  </div>
                </div>
                {answered.fullSolution ? (
                  <div className="rounded-card border border-border bg-card p-5">
                    <h2 className="text-sm font-extrabold text-muted-foreground">Toʻliq yechim</h2>
                    <div className="mt-3 text-base">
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
  const tone = !answered ? 'neutral' : answered.isCorrect ? 'correct' : 'wrong';
  const nextLabel = isLast ? 'Natijani koʻrish' : 'Davom etish';

  return (
    <motion.div
      layout={!reduceMotion}
      className={cn(
        'fixed inset-x-0 bottom-0 z-30 border-t-2 pb-[max(env(safe-area-inset-bottom),1rem)] transition-colors duration-200',
        tone === 'neutral' && 'border-border bg-background',
        tone === 'correct' && 'border-success/40 bg-success-soft',
        tone === 'wrong' && 'border-error/40 bg-error-soft',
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
                <CheckCircle2 className="size-9 shrink-0 text-success" aria-hidden="true" />
              ) : (
                <XCircle className="size-9 shrink-0 text-error" aria-hidden="true" />
              )}
              <div>
                <p
                  className={cn(
                    'text-lg font-extrabold',
                    answered.isCorrect ? 'text-success-ink' : 'text-error-ink',
                  )}
                >
                  {answered.isCorrect
                    ? 'Toʻgʻri!'
                    : answered.selectedIndex === null
                      ? 'Vaqt tugadi'
                      : 'Notoʻgʻri'}
                </p>
                <p className="flex items-center gap-1 text-sm font-bold text-foreground/80">
                  <Sparkles className="size-4" aria-hidden="true" />+{answered.xpAwarded} XP
                  {!answered.isCorrect ? (
                    <span className="font-semibold">
                      {' '}
                      · Toʻgʻri javob: {ANSWER_LETTERS[answered.correctIndex]}
                    </span>
                  ) : null}
                </p>
              </div>
            </motion.div>
          ) : (
            <p className="hidden text-sm text-muted-foreground sm:block">
              Variantni tanlang: <kbd className="font-bold">1–4</kbd> yoki{' '}
              <kbd className="font-bold">A–D</kbd>
            </p>
          )}
        </div>
        {answered ? (
          <Button
            size="lg"
            variant={answered.isCorrect ? 'success' : 'primary'}
            onClick={onNext}
            className="sm:min-w-48"
            autoFocus
          >
            {nextLabel}
          </Button>
        ) : (
          <Button
            size="lg"
            disabled={!canCheck}
            loading={submitting}
            onClick={onCheck}
            className="sm:min-w-48"
          >
            Tekshirish
          </Button>
        )}
      </div>
    </motion.div>
  );
}
