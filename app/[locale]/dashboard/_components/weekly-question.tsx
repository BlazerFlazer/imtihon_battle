'use client';

import { useRouter } from '@/i18n/navigation';
import { useTranslations } from 'next-intl';
import { useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/toaster';
import { ApiRequestError } from '@/lib/client/api';
import { useApiFetch } from '@/lib/client/api-context';
import type { StartAttemptResponse } from '@/lib/shared/practice';
import { cn } from '@/lib/utils';

/**
 * "Haftaning eng qiyin savoli": the question's top shows, its bottom is blurred until pressed.
 * The share answering right is drawn as a thin bar filling from the left. "Sinab koʻring"
 * opens a one-question test; the server chooses the question and never sends the answer first.
 */
export function WeeklyQuestion({
  percent,
  meta,
  based,
  children,
}: {
  percent: number;
  /** Topic and subject. */
  meta: string;
  /** "Based on N answers in the last 7 days". */
  based: string;
  /** The question text, rendered on the server (formulas included). */
  children: ReactNode;
}) {
  const t = useTranslations('dashboard');
  const router = useRouter();
  const api = useApiFetch();
  const [open, setOpen] = useState(false);
  const [starting, setStarting] = useState(false);

  const start = async () => {
    setStarting(true);
    try {
      const { attemptId } = await api<StartAttemptResponse>('/api/practice/attempts', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ weekly: true }),
      });
      router.push(`/practice/test/${attemptId}`);
    } catch (error) {
      toast.error(error instanceof ApiRequestError ? error.message : t('wqFailed'));
      setStarting(false);
    }
  };

  return (
    <section aria-labelledby="weekly-title" className="mt-12 border-t-2 border-border-strong pt-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 id="weekly-title" className="title text-2xl">
          {t('wqTitle')}
        </h2>
        <p className="text-sm text-ink-soft">{meta}</p>
      </div>
      <p className="mt-4 text-lg font-semibold">{t('wqStat', { percent })}</p>
      <div className="mt-2 flex items-center gap-3">
        <div className="h-1.5 w-full max-w-md overflow-hidden rounded-xs bg-surface-2">
          <div
            className="reveal-bar h-full bg-fuchsia"
            style={{ width: `${percent}%` }}
            aria-hidden="true"
          />
        </div>
        <span className="data text-sm">{percent}%</span>
      </div>
      <p className="mt-1 text-xs text-ink-soft">{based}</p>

      <div className="relative mt-5 max-w-3xl">
        <div
          id="weekly-text"
          className={cn(
            'overflow-hidden text-lg transition-[max-height] duration-300 ease-out-soft',
            open ? 'max-h-[40rem]' : 'max-h-[4.75rem]',
          )}
        >
          {children}
        </div>
        {!open ? (
          // The lower half stays blurred until asked for: a peek, not the whole question.
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-1/2 bottom-0 bg-background/40 [mask-image:linear-gradient(to_bottom,transparent,black_35%)] backdrop-blur-[5px]"
          />
        ) : null}
      </div>
      <div className="mt-4 flex flex-wrap gap-3">
        {!open ? (
          <Button variant="secondary" aria-controls="weekly-text" onClick={() => setOpen(true)}>
            {t('wqReveal')}
          </Button>
        ) : null}
        <Button onClick={start} loading={starting}>
          {t('wqTry')}
        </Button>
      </div>
    </section>
  );
}
