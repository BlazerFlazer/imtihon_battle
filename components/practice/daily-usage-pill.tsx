import { Infinity as InfinityIcon, Zap } from 'lucide-react';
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
  if (usage.limit === null) {
    return (
      <span
        className={cn(
          'inline-flex h-9 items-center gap-1.5 rounded-full bg-gradient-pro px-3.5 text-sm font-bold text-pro-foreground',
          className,
        )}
      >
        <InfinityIcon className="size-4" aria-hidden="true" />
        PRO: cheksiz
      </span>
    );
  }

  const remaining = usage.remaining ?? 0;
  const tone =
    remaining === 0
      ? 'bg-error-soft text-error-ink'
      : remaining <= 5
        ? 'bg-warning-soft text-warning-ink'
        : 'bg-primary-soft text-primary-ink';

  return (
    <span
      className={cn(
        'inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-sm font-bold',
        tone,
        className,
      )}
      aria-label={`Bugun ${usage.limit} ta savoldan ${remaining} tasi qoldi`}
    >
      <Zap className="size-4" aria-hidden="true" />
      <span className="font-semibold">Bugun qoldi:</span>
      <span className="tabular-nums">
        {remaining} / {usage.limit}
      </span>
    </span>
  );
}
