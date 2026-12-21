'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { useApiFetch } from '@/lib/client/api-context';

interface Stats {
  percent: number;
  total: number;
}

/**
 * "62% toʻgʻri javob berdi" under an answered question: everyone's answers in tests and battles,
 * as a thin bar. Loaded after the answer, without holding it up; hidden while there are too few
 * answers to mean anything.
 */
export function AnswerCrowd({ questionId }: { questionId: string }) {
  const t = useTranslations('test');
  const api = useApiFetch();
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    let live = true;
    api<{ stats: Stats | null }>(`/api/questions/${questionId}/stats`)
      .then((body) => {
        if (live) setStats(body.stats);
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [api, questionId]);

  if (!stats) return null;
  return (
    <div>
      <p className="font-semibold">{t('crowd', { percent: stats.percent })}</p>
      <div className="mt-2 flex max-w-md items-center gap-3">
        <div className="h-1.5 flex-1 overflow-hidden rounded-xs bg-surface-2" aria-hidden="true">
          <div
            className="reveal-bar h-full bg-forest dark:bg-lime"
            style={{ width: `${stats.percent}%` }}
          />
        </div>
        <span className="data text-sm">{stats.percent}%</span>
      </div>
      <p className="mt-1 text-xs text-ink-soft">{t('crowdBased', { total: stats.total })}</p>
    </div>
  );
}
