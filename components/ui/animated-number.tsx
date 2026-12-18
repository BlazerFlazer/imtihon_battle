'use client';

import NumberFlow from '@number-flow/react';
import { useLocale } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import type { Locale } from '@/lib/shared/constants';
import { numberLocale } from '@/lib/shared/format';
import { cn } from '@/lib/utils';

interface AnimatedNumberProps {
  value: number;
  /** Text glued to the number, e.g. "+" or " XP". Kept inside so it moves with the digits. */
  prefix?: string;
  suffix?: string;
  /** Count up from zero the first time it scrolls into view (landing counters, results). */
  fromZero?: boolean;
  className?: string;
}

/**
 * An odometer: only the digits that change roll, up when the number grows and down when it
 * shrinks. Grouping follows the page language. Reduced motion → the number just changes.
 */
export function AnimatedNumber({
  value,
  prefix,
  suffix,
  fromZero = true,
  className,
}: AnimatedNumberProps) {
  const locale = useLocale() as Locale;
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(!fromZero);

  useEffect(() => {
    if (shown) return;
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setShown(true);
        observer.disconnect();
      },
      { rootMargin: '-40px' },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [shown]);

  return (
    <span ref={ref} className={cn('inline-block tabular-nums', className)}>
      <NumberFlow
        value={shown ? value : 0}
        locales={numberLocale[locale]}
        format={{ maximumFractionDigits: 0 }}
        prefix={prefix}
        suffix={suffix}
        spinTiming={{ duration: 520, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }}
        opacityTiming={{ duration: 260, easing: 'ease-out' }}
        transformTiming={{ duration: 420, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }}
      />
    </span>
  );
}
