'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { RatingStars } from '@/components/ui/rating-stars';
import { toast } from '@/components/ui/toaster';
import { useApiFetch } from '@/lib/client/api-context';
import { cn } from '@/lib/utils';

/**
 * "Savol qanchalik foydali?" under an answered question. The stars change at once; the server
 * keeps the latest choice (and refuses a rating before the question was answered).
 */
export function QuestionRating({
  questionId,
  initial = null,
  className,
}: {
  questionId: string;
  initial?: number | null;
  className?: string;
}) {
  const t = useTranslations('common.rating');
  const api = useApiFetch();
  const [value, setValue] = useState<number | null>(initial);

  const rate = async (stars: number) => {
    const previous = value;
    setValue(stars);
    try {
      await api(`/api/questions/${questionId}/rating`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ usefulness: stars }),
      });
    } catch {
      setValue(previous);
      toast.error(t('failed'));
    }
  };

  return (
    <div className={cn('flex flex-wrap items-center gap-x-4 gap-y-1', className)}>
      <span className="text-sm font-semibold text-ink-soft">{t('label')}</span>
      <RatingStars
        value={value}
        onChange={rate}
        label={t('label')}
        starLabel={(count) => t('star', { count })}
      />
    </div>
  );
}
