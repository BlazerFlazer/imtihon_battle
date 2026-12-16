'use client';

import { Progress as ProgressPrimitive } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

interface ProgressProps extends ComponentProps<typeof ProgressPrimitive.Root> {
  value: number;
  max?: number;
  tone?: 'primary' | 'success' | 'warning' | 'pro';
  indicatorClassName?: string;
}

const toneClasses: Record<NonNullable<ProgressProps['tone']>, string> = {
  primary: '[--fill:linear-gradient(var(--primary),var(--primary))]',
  success: '[--fill:linear-gradient(var(--success),var(--success))]',
  warning: '[--fill:linear-gradient(var(--warning),var(--warning))]',
  pro: '[--fill:var(--iridescent)]',
};

export function Progress({
  value,
  max = 100,
  tone = 'primary',
  className,
  indicatorClassName,
  ...props
}: ProgressProps) {
  const percent = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;

  return (
    <ProgressPrimitive.Root
      value={value}
      max={max}
      // A ruler: ink outline, a tick every tenth, the filled part in pen with grain.
      className={cn(
        'relative h-3 w-full overflow-hidden rounded-[3px] border-[1.5px] border-ink/70 bg-paper-2',
        "after:pointer-events-none after:absolute after:inset-0 after:z-10 after:bg-[repeating-linear-gradient(90deg,transparent_0_calc(10%-1px),color-mix(in_oklab,var(--ink)_40%,transparent)_calc(10%-1px)_10%)] after:bg-size-[100%_45%] after:bg-no-repeat after:content-['']",
        className,
      )}
      {...props}
    >
      <ProgressPrimitive.Indicator
        className={cn(
          'relative h-full fill-grain transition-[width] duration-500 ease-out-soft',
          toneClasses[tone],
          indicatorClassName,
        )}
        style={{ width: `${percent}%` }}
      />
    </ProgressPrimitive.Root>
  );
}
