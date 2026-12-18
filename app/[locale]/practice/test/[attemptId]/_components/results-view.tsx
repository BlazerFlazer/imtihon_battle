'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { RotateCcw, Sparkles, X } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import type { Route } from 'next';
import { Link, useRouter } from '@/i18n/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { InkCheck, InkCircle } from '@/components/ink/marks';
import { MathText } from '@/components/math-text';
import { ScoreSheet } from '@/components/paper/score-sheet';
import { AnimatedNumber } from '@/components/ui/animated-number';
import { RevealText } from '@/components/motion/reveal-text';
import { Button } from '@/components/ui/button';
import { ApiRequestError } from '@/lib/client/api';
import { useApiFetch } from '@/lib/client/api-context';
import { ANSWER_LETTERS } from '@/lib/shared/constants';
import { localize } from '@/lib/shared/localized';
import type {
  AttemptMode,
  AttemptTopicInfo,
  PracticeQuestion,
  StartAttemptResponse,
} from '@/lib/shared/practice';
import { cn } from '@/lib/utils';

/** The teacher's remark under the grade. */
function verdict(ratio: number) {
  if (ratio >= 0.9) return 'great' as const;
  if (ratio >= 0.7) return 'good' as const;
  if (ratio >= 0.4) return 'ok' as const;
  return 'repeat' as const;
}

export function ResultsView({
  topic,
  mode,
  questions,
  correctCount,
  xpEarned,
  backHref,
}: {
  attemptId: string;
  topic: AttemptTopicInfo | null;
  mode: AttemptMode;
  questions: PracticeQuestion[];
  correctCount: number;
  xpEarned: number;
  backHref: Route;
}) {
  const router = useRouter();
  const apiFetch = useApiFetch();
  const reduceMotion = useReducedMotion();
  const [restarting, setRestarting] = useState(false);
  const locale = useLocale();
  const t = useTranslations('test.results');
  const tt = useTranslations('test');
  const total = questions.length;
  const ratio = total > 0 ? correctCount / total : 0;
  const title = t(verdict(ratio));

  async function restart() {
    const body =
      mode === 'MISTAKES'
        ? { path: '/api/practice/mistakes', payload: { restart: true } }
        : topic
          ? { path: '/api/practice/attempts', payload: { topicId: topic.id, restart: true } }
          : null;
    if (!body) return;
    setRestarting(true);
    try {
      const result = await apiFetch<StartAttemptResponse>(body.path, {
        method: 'POST',
        body: JSON.stringify(body.payload),
      });
      router.push(`/practice/test/${result.attemptId}`);
    } catch (error) {
      if (error instanceof ApiRequestError && error.code === 'DAILY_LIMIT') {
        toast.error(t('limit'));
      } else {
        toast.error(error instanceof ApiRequestError ? error.message : t('startFailed'));
      }
      setRestarting(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-10 sm:py-14">
      {/* The marked paper: the grade circled in red pen in the corner, the remark beside it. */}
      <motion.section
        initial={reduceMotion ? false : { opacity: 0, y: 12, rotate: -1 }}
        animate={{ opacity: 1, y: 0, rotate: 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="bg-margin shadow-md relative rounded-card border border-border bg-card py-7 pr-5 pl-14 sm:pr-8 sm:pl-16"
        aria-labelledby="results-title"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            {mode === 'MISTAKES' || topic ? (
              <p className="text-sm font-semibold text-ink-soft">
                {mode === 'MISTAKES' ? tt('mistakesMode') : localize(topic?.title, locale)}
              </p>
            ) : null}
            <h1
              id="results-title"
              className="mt-1 font-hand text-[2.1rem] leading-none font-semibold tracking-normal text-error-ink"
            >
              <RevealText text={title} step={60} />
            </h1>
          </div>
          {/* The score sheet below states the same result for screen readers. */}
          <span
            aria-hidden="true"
            className="relative shrink-0 px-3 py-2 font-hand text-[2.6rem] leading-none text-error-ink tabular-nums"
          >
            <InkCircle
              stretch
              className="absolute -inset-1 h-[calc(100%+0.5rem)] w-[calc(100%+0.5rem)] text-error-ink"
            />
            {correctCount}/{total}
          </span>
        </div>

        <ScoreSheet
          label={t('label')}
          dense
          className="mt-6"
          items={[
            {
              label: t('correctAnswers'),
              value: (
                <>
                  <AnimatedNumber value={correctCount} />
                  <span className="text-ink-soft">/{total}</span>
                </>
              ),
            },
            {
              icon: <Sparkles aria-hidden="true" />,
              label: t('xp'),
              value: <AnimatedNumber value={xpEarned} />,
            },
          ]}
        />

        <div className="mt-6 grid w-full grid-cols-1 gap-3 sm:auto-cols-fr sm:grid-flow-col">
          {mode === 'MISTAKES' || topic ? (
            <Button
              size="lg"
              fullWidth
              leftIcon={<RotateCcw />}
              loading={restarting}
              onClick={() => void restart()}
            >
              {t('again')}
            </Button>
          ) : null}
          <Button asChild size="lg" variant="secondary" fullWidth>
            <Link href={backHref}>{t('back')}</Link>
          </Button>
        </div>
      </motion.section>

      <section className="mt-12" aria-labelledby="review-title">
        <h2 id="review-title" className="text-lg">
          {t('review')}
        </h2>
        {/* One ruled sheet, each answer ticked or crossed in the margin. */}
        <ol className="bg-margin shadow-md mt-4 rounded-card border border-border bg-card">
          {questions.map((question, index) => {
            const answer = question.answer;
            const correct = answer?.isCorrect ?? false;
            const correctText = answer
              ? localize(question.options[answer.correctIndex], locale)
              : '';
            return (
              <li
                key={question.id}
                className="relative border-b border-dashed border-border py-4 pr-4 pl-16 last:border-b-0"
              >
                <span
                  className={cn(
                    'absolute top-3 left-2 grid size-8 place-items-center',
                    correct ? 'text-success-ink' : 'text-error-ink',
                  )}
                >
                  {correct ? (
                    <>
                      <InkCheck animate={false} className="size-8" />
                      <span className="sr-only">{t('isCorrect')}</span>
                    </>
                  ) : (
                    <X className="size-7" strokeWidth={2.6} aria-label={t('isWrong')} />
                  )}
                </span>
                <div className="min-w-0">
                  <p className="font-semibold text-pretty">
                    {index + 1}. <MathText text={localize(question.text, locale)} />
                  </p>
                  {answer ? (
                    <p className="mt-1 text-sm text-ink-soft">
                      {t('rightAnswer')}{' '}
                      <span className="font-bold text-foreground">
                        {ANSWER_LETTERS[answer.correctIndex]}) {correctText}
                      </span>
                      {!correct && answer.selectedIndex === null ? t('timeUp') : null}
                    </p>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </main>
  );
}
