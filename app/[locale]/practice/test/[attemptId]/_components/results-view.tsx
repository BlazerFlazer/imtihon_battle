'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { useLocale, useTranslations } from 'next-intl';
import type { Route } from 'next';
import { Link, useRouter } from '@/i18n/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { Check, X } from '@/components/icons';
import { MathText } from '@/components/math-text';
import { AnimatedNumber } from '@/components/ui/animated-number';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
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
    <main id="main" tabIndex={-1} className="mx-auto w-full max-w-3xl px-4 py-10 sm:py-16">
      <motion.section
        initial={reduceMotion ? false : { opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        aria-labelledby="results-title"
      >
        {mode === 'MISTAKES' || topic ? (
          <p className="text-sm font-semibold text-ink-soft">
            {mode === 'MISTAKES' ? tt('mistakesMode') : localize(topic?.title, locale)}
          </p>
        ) : null}
        <h1 id="results-title" className="mt-2 title text-5xl text-balance sm:text-6xl">
          {title}
        </h1>
        <dl className="mt-8 flex flex-wrap items-end gap-x-12 gap-y-6">
          <div>
            <dt className="text-sm text-ink-soft">{t('correctAnswers')}</dt>
            <dd className="mt-2 title text-[7rem] leading-[0.85] sm:text-[10rem]">
              <AnimatedNumber value={correctCount} />
              <span className="text-ink-soft">/{total}</span>
            </dd>
          </div>
          <div className="pb-2">
            <dt className="text-sm text-ink-soft">{t('xp')}</dt>
            <dd className="mt-2 data text-4xl font-semibold">
              +<AnimatedNumber value={xpEarned} />
            </dd>
          </div>
        </dl>
        <Progress
          value={correctCount}
          max={total}
          tone={ratio >= 0.7 ? 'success' : 'warning'}
          className="mt-6"
          aria-hidden="true"
        />

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          {mode === 'MISTAKES' || topic ? (
            <Button size="lg" loading={restarting} onClick={() => void restart()}>
              {t('again')}
            </Button>
          ) : null}
          <Button asChild size="lg" variant="secondary">
            <Link href={backHref}>{t('back')}</Link>
          </Button>
        </div>
      </motion.section>

      <section className="mt-16" aria-labelledby="review-title">
        <h2 id="review-title" className="title text-3xl">
          {t('review')}
        </h2>
        <ol className="mt-4 border-t-2 border-border-strong">
          {questions.map((question, index) => {
            const answer = question.answer;
            const correct = answer?.isCorrect ?? false;
            const correctText = answer
              ? localize(question.options[answer.correctIndex], locale)
              : '';
            return (
              <li
                key={question.id}
                className="grid grid-cols-[2rem_1.75rem_minmax(0,1fr)] gap-x-3 border-b border-border py-4"
              >
                <span aria-hidden="true" className="pt-0.5 data text-sm text-ink-soft">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span
                  className={cn(
                    'mt-0.5 grid size-6 place-items-center rounded-xs',
                    correct ? 'bg-success text-success-foreground' : 'bg-error-strong text-white',
                  )}
                >
                  {correct ? <Check className="size-4" /> : <X className="size-4" />}
                  <span className="sr-only">{correct ? t('isCorrect') : t('isWrong')}</span>
                </span>
                <div className="min-w-0">
                  <p className="font-semibold text-pretty">
                    <MathText text={localize(question.text, locale)} />
                  </p>
                  {answer ? (
                    <p className="mt-1 text-sm text-ink-soft">
                      {t('rightAnswer')}{' '}
                      <span className="font-semibold text-foreground">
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
