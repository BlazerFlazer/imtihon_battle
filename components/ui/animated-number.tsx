'use client';

import { useLocale } from 'next-intl';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { Locale } from '@/lib/shared/constants';
import { formatNumber } from '@/lib/shared/format';
import { cn } from '@/lib/utils';

interface AnimatedNumberProps {
  value: number;
  /** Format for display; defaults to the page language's digit grouping. */
  format?: (value: number) => string;
  durationMs?: number;
  className?: string;
}

/** Fast start, soft landing — close to cubic-bezier(0.22, 1, 0.36, 1). */
const easeOut = (t: number) => 1 - (1 - t) ** 4;

/**
 * Counts from the previous value to the new one — for XP, points and stats.
 * Starts once it is on screen. Frames are written straight into the DOM: re-rendering React on
 * every frame is costly on phones. Plain requestAnimationFrame, so pages that only need a counter
 * (the landing) don't load an animation library.
 */
export function AnimatedNumber({
  value,
  format: customFormat,
  durationMs = 900,
  className,
}: AnimatedNumberProps) {
  const locale = useLocale() as Locale;
  const localeFormat = useCallback((value: number) => formatNumber(value, locale), [locale]);
  const format = customFormat ?? localeFormat;
  const ref = useRef<HTMLSpanElement>(null);
  const digits = useRef<HTMLSpanElement>(null);
  const shown = useRef(0);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setInView(true);
        observer.disconnect();
      },
      { rootMargin: '-40px' },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!inView) return;
    const paint = (current: number) => {
      shown.current = current;
      if (digits.current) digits.current.textContent = format(Math.round(current));
    };
    const from = shown.current;
    if (from === value || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      paint(value);
      return;
    }
    let frame = 0;
    const start = performance.now();
    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / durationMs);
      paint(from + (value - from) * easeOut(progress));
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [inView, value, durationMs, format]);

  return (
    <span ref={ref} className={cn('tabular-nums', className)}>
      <span ref={digits} aria-hidden="true">
        {format(0)}
      </span>
      <span className="sr-only">{format(value)}</span>
    </span>
  );
}
