'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

/** Per-question countdown; calls onExpire once when it reaches zero while running. */
export function QuestionTimer({
  seconds,
  running,
  onExpire,
}: {
  seconds: number;
  running: boolean;
  onExpire: () => void;
}) {
  const [left, setLeft] = useState(seconds);
  const t = useTranslations('test');
  const expireRef = useRef(onExpire);
  expireRef.current = onExpire;

  useEffect(() => {
    if (!running) return;
    const deadline = Date.now() + left * 1000;
    const tick = setInterval(() => {
      const next = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setLeft(next);
      if (next === 0) {
        clearInterval(tick);
        expireRef.current();
      }
    }, 250);
    return () => clearInterval(tick);
    // `left` is read once per run: pausing and resuming continues from where it stopped.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  const urgent = left <= 10;
  return (
    <span
      className={cn(
        // Mono figures in a frame; the last ten seconds turn fuchsia.
        'inline-flex h-10 min-w-16 items-center justify-center rounded-xs border-2 px-2 data text-base font-semibold transition-colors',
        urgent ? 'border-error-ink text-error-ink' : 'border-border-strong text-foreground',
      )}
      role="timer"
      aria-label={t('timerLeft', { seconds: left })}
    >
      {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
    </span>
  );
}
