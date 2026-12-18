import { Infinity as InfinityIcon, Zap } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { AnimatedNumber } from '@/components/ui/animated-number';
import type { DailyUsageInfo } from '@/lib/shared/practice';
import { cn } from '@/lib/utils';

/** "Bugun 7 / 15 qoldi" — always visible to free users. */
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
          'inline-flex h-9 -rotate-1 items-center gap-1.5 rounded-[6px] border-2 border-edge fill-grain px-3.5 text-sm font-bold text-pro-foreground [--fill:var(--iridescent)]',
          className,
        )}
      >
        <InfinityIcon className="size-4" aria-hidden="true" />
        {t('proUnlimited')}
      </span>
    );
  }

  const remaining = usage.remaining ?? 0;
  const tone =
    remaining === 0
      ? 'border-error-ink/70 bg-error-soft text-error-ink'
      : remaining <= 5
        ? 'border-warning-ink/60 bg-warning-soft text-warning-ink'
        : 'border-primary-ink/70 bg-primary-soft text-primary-ink';

  return (
    <span
      className={cn(
        // A rubber stamp, like the badges.
        'inline-flex h-9 -rotate-1 items-center gap-1.5 rounded-[6px] border-2 px-3.5 text-sm font-bold',
        tone,
        className,
      )}
      aria-label={t('label', { limit: usage.limit, remaining })}
    >
      <Zap className="size-4" aria-hidden="true" />
      <span className="font-semibold">{t('left')}</span>
      {/* Rolls down one digit at a time as questions are used up. */}
      <span className="tabular-nums">
        <AnimatedNumber value={remaining} fromZero={false} /> / {usage.limit}
      </span>
    </span>
  );
}
