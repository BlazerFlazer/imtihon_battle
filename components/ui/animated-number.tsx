'use client';

import { animate, useInView, useMotionValue, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

interface AnimatedNumberProps {
  value: number;
  /** Format for display; defaults to grouped digits with a narrow space. */
  format?: (value: number) => string;
  durationMs?: number;
  className?: string;
}

const defaultFormat = (value: number) =>
  new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 }).format(value);

/** Counts from the previous value to the new one — for XP, points and stats. */
export function AnimatedNumber({
  value,
  format = defaultFormat,
  durationMs = 900,
  className,
}: AnimatedNumberProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });
  const reduceMotion = useReducedMotion();
  const motionValue = useMotionValue(0);
  const [display, setDisplay] = useState(() => format(0));

  useEffect(
    () => motionValue.on('change', (latest) => setDisplay(format(Math.round(latest)))),
    [motionValue, format],
  );

  useEffect(() => {
    if (!inView) return;
    if (reduceMotion) {
      motionValue.set(value);
      return;
    }
    const controls = animate(motionValue, value, {
      duration: durationMs / 1000,
      ease: [0.22, 1, 0.36, 1],
    });
    return () => controls.stop();
  }, [inView, value, durationMs, reduceMotion, motionValue]);

  return (
    <span ref={ref} className={cn('tabular-nums', className)}>
      <span aria-hidden="true">{display}</span>
      <span className="sr-only">{format(value)}</span>
    </span>
  );
}
