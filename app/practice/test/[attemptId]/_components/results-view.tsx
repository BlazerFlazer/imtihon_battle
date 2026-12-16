'use client';

import { motion, useReducedMotion } from 'framer-motion';
import {
  BookOpen,
  Check,
  Dumbbell,
  PartyPopper,
  RotateCcw,
  Sparkles,
  Trophy,
  X,
  type LucideIcon,
} from 'lucide-react';
import type { Route } from 'next';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { MathText } from '@/components/math-text';
import { AnimatedNumber } from '@/components/ui/animated-number';
import { Button } from '@/components/ui/button';
import { ApiRequestError } from '@/lib/client/api';
import { useApiFetch } from '@/lib/client/api-context';
import { ANSWER_LETTERS, type Locale } from '@/lib/shared/constants';
import { localize } from '@/lib/shared/localized';
import type {
  AttemptMode,
  AttemptTopicInfo,
  PracticeQuestion,
  StartAttemptResponse,
} from '@/lib/shared/practice';
import { cn } from '@/lib/utils';

function verdict(ratio: number): { Icon: LucideIcon; tone: string; title: string } {
  if (ratio >= 0.9)
    return { Icon: Trophy, tone: 'bg-gradient-pro text-pro-foreground', title: 'Ajoyib natija!' };
  if (ratio >= 0.7)
    return { Icon: PartyPopper, tone: 'bg-success-soft text-success-ink', title: 'Yaxshi ish!' };
  if (ratio >= 0.4)
    return {
      Icon: Dumbbell,
      tone: 'bg-warning-soft text-warning-ink',
      title: 'Yomon emas, davom eting',
    };
  return {
    Icon: BookOpen,
    tone: 'bg-primary-soft text-primary-ink',
    title: 'Mavzuni yana takrorlang',
  };
}

export function ResultsView({
  topic,
  mode,
  questions,
  correctCount,
  xpEarned,
  locale,
  backHref,
}: {
  attemptId: string;
  topic: AttemptTopicInfo | null;
  mode: AttemptMode;
  questions: PracticeQuestion[];
  correctCount: number;
  xpEarned: number;
  locale: Locale;
  backHref: Route;
}) {
  const router = useRouter();
  const apiFetch = useApiFetch();
  const reduceMotion = useReducedMotion();
  const [restarting, setRestarting] = useState(false);
  const total = questions.length;
  const ratio = total > 0 ? correctCount / total : 0;
  const { Icon, tone, title } = verdict(ratio);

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
      router.push(`/practice/test/${result.attemptId}` as Route);
    } catch (error) {
      if (error instanceof ApiRequestError && error.code === 'DAILY_LIMIT') {
        toast.error('Bugungi bepul savollar tugadi. Ertaga qayta urinib koʻring.');
      } else {
        toast.error(error instanceof ApiRequestError ? error.message : 'Testni boshlab boʻlmadi.');
      }
      setRestarting(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-10 sm:py-14">
      <motion.section
        initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-col items-center text-center"
        aria-labelledby="results-title"
      >
        <span className={cn('grid size-20 place-items-center rounded-full', tone)}>
          <Icon className="size-10" aria-hidden="true" />
        </span>
        <h1 id="results-title" className="mt-4 text-2xl font-extrabold sm:text-3xl">
          {title}
        </h1>
        {mode === 'MISTAKES' || topic ? (
          <p className="mt-1 text-base text-muted-foreground">
            {mode === 'MISTAKES' ? 'Xatolar ustida ishlash' : localize(topic?.title, locale)}
          </p>
        ) : null}

        <dl className="mt-8 grid w-full grid-cols-2 gap-3">
          <div className="rounded-card border border-border bg-card p-5">
            <dt className="text-sm font-semibold text-muted-foreground">Toʻgʻri javoblar</dt>
            <dd className="mt-1 text-3xl font-extrabold tabular-nums">
              <AnimatedNumber value={correctCount} />
              <span className="text-muted-foreground">/{total}</span>
            </dd>
          </div>
          <div className="rounded-card border border-border bg-card p-5">
            <dt className="text-sm font-semibold text-muted-foreground">Olingan XP</dt>
            <dd className="mt-1 flex items-center justify-center gap-1.5 text-3xl font-extrabold text-primary-ink tabular-nums">
              <Sparkles className="size-6" aria-hidden="true" />
              <AnimatedNumber value={xpEarned} />
            </dd>
          </div>
        </dl>

        <div className="mt-6 grid w-full grid-cols-1 gap-3 sm:auto-cols-fr sm:grid-flow-col">
          {mode === 'MISTAKES' || topic ? (
            <Button
              size="lg"
              fullWidth
              leftIcon={<RotateCcw />}
              loading={restarting}
              onClick={() => void restart()}
            >
              Yana bir bor
            </Button>
          ) : null}
          <Button asChild size="lg" variant="outline" fullWidth>
            <Link href={backHref}>Mavzularga qaytish</Link>
          </Button>
        </div>
      </motion.section>

      <section className="mt-12" aria-labelledby="review-title">
        <h2 id="review-title" className="text-lg font-extrabold">
          Javoblar tahlili
        </h2>
        <ol className="mt-4 flex flex-col gap-3">
          {questions.map((question, index) => {
            const answer = question.answer;
            const correct = answer?.isCorrect ?? false;
            const correctText = answer
              ? localize(question.options[answer.correctIndex], locale)
              : '';
            return (
              <li
                key={question.id}
                className="flex gap-3 rounded-card border border-border bg-card p-4"
              >
                <span
                  className={cn(
                    'grid size-8 shrink-0 place-items-center rounded-full',
                    correct ? 'bg-success-soft text-success-ink' : 'bg-error-soft text-error-ink',
                  )}
                >
                  {correct ? (
                    <Check className="size-4" strokeWidth={3} aria-label="Toʻgʻri" />
                  ) : (
                    <X className="size-4" strokeWidth={3} aria-label="Notoʻgʻri" />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-pretty">
                    {index + 1}. <MathText text={localize(question.text, locale)} />
                  </p>
                  {answer ? (
                    <p className="mt-1 text-sm text-muted-foreground">
                      Toʻgʻri javob:{' '}
                      <span className="font-bold text-foreground">
                        {ANSWER_LETTERS[answer.correctIndex]}) {correctText}
                      </span>
                      {!correct && answer.selectedIndex === null ? ' · vaqt tugadi' : null}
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
