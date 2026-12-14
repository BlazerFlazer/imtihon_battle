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
  primary: 'bg-gradient-primary',
  success: 'bg-success',
  warning: 'bg-warning',
  pro: 'bg-gradient-pro',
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
      className={cn('relative h-3 w-full overflow-hidden rounded-full bg-muted', className)}
      {...props}
    >
      <ProgressPrimitive.Indicator
        className={cn(
          'relative h-full rounded-full transition-[width] duration-500 ease-out-soft',
          // Glossy highlight along the top, like a filled tube.
          "after:absolute after:inset-x-2 after:top-[3px] after:h-[3px] after:rounded-full after:bg-white/30 after:content-['']",
          toneClasses[tone],
          indicatorClassName,
        )}
        style={{ width: `${percent}%` }}
      />
    </ProgressPrimitive.Root>
  );
}
