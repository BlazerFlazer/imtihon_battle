import { useTranslations } from 'next-intl';
import { AnimatedNumber } from '@/components/ui/animated-number';
import type { DailyUsageInfo } from '@/lib/shared/practice';
import { cn } from '@/lib/utils';

/** "Bugun qoldi 7/15": always visible to free users. Turns fuchsia when nothing is left. */
export function DailyUsagePill({
  usage,
  className,
}: {
  usage: DailyUsageInfo;
  className?: string;
}) {
  const t = useTranslations('common.usage');
  if (usage.limit === null) {
    return (
      <span
        className={cn(
          'inline-flex h-10 items-center rounded-xs bg-primary px-3 text-sm font-semibold text-primary-foreground',
          className,
        )}
      >
        {t('proUnlimited')}
      </span>
    );
  }

  const remaining = usage.remaining ?? 0;
  return (
    <span
      className={cn(
        'inline-flex h-10 items-center gap-2 rounded-xs border-2 px-3 text-sm font-semibold',
        remaining === 0
          ? 'border-error-ink text-error-ink'
          : 'border-border-strong text-foreground',
        className,
      )}
      aria-label={t('label', { limit: usage.limit, remaining })}
    >
      <span>{t('left')}</span>
      {/* Rolls down one digit at a time as questions are used up. */}
      <span className="data">
        <AnimatedNumber value={remaining} fromZero={false} />/{usage.limit}
      </span>
    </span>
  );
}
