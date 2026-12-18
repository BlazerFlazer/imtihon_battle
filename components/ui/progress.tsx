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
  primary: 'bg-primary',
  success: 'bg-success',
  warning: 'bg-warning',
  pro: 'bg-primary',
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
      // A flat bar in a 1px frame of the text colour, so lime still reads on white.
      className={cn(
        'relative h-3 w-full overflow-hidden rounded-xs border border-border-strong bg-background',
        className,
      )}
      {...props}
    >
      <ProgressPrimitive.Indicator
        className={cn(
          'h-full transition-[width] duration-500 ease-out-soft',
          toneClasses[tone],
          indicatorClassName,
        )}
        style={{ width: `${percent}%` }}
      />
    </ProgressPrimitive.Root>
  );
}
