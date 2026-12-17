'use client';

import { Timer } from 'lucide-react';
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
        // A stopwatch stamp; turns red pen for the last ten seconds.
        'inline-flex h-9 items-center gap-1.5 rounded-[6px] border-2 px-3 text-sm font-bold tabular-nums transition-colors',
        urgent
          ? 'border-error-ink bg-error-soft text-error-ink'
          : 'border-edge bg-card text-foreground',
      )}
      role="timer"
      aria-label={t('timerLeft', { seconds: left })}
    >
      <Timer className={cn('size-4', urgent && running && 'animate-pulse')} aria-hidden="true" />
      {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}
    </span>
  );
}
