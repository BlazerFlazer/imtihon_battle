'use client';

import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';

/**
 * Countdown to the server deadline. `now` is server time, so every screen in the room shows
 * the same number, whatever its own clock says.
 */
export function TimerRing({
  startsAt,
  deadline,
  now,
  className,
  strokeWidth = 8,
}: {
  startsAt: string;
  deadline: string;
  now: number;
  className?: string;
  strokeWidth?: number;
}) {
  const t = useTranslations('battle.round');
  const start = Date.parse(startsAt);
  const end = Date.parse(deadline);
  const left = Math.max(0, Math.min(end - now, end - start));
  const seconds = Math.ceil(left / 1000);
  const fraction = end > start ? left / (end - start) : 0;
  const radius = 50 - strokeWidth / 2;
  const circumference = 2 * Math.PI * radius;
  // Lime while there is time, fuchsia for the last five seconds.
  const urgent = seconds <= 5;

  return (
    <div
      className={cn('relative grid size-16 shrink-0 place-items-center', className)}
      role="timer"
      aria-label={t('timeLeft', { seconds })}
    >
      <svg
        viewBox="0 0 100 100"
        className="absolute inset-0 size-full -rotate-90"
        aria-hidden="true"
      >
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          className="stroke-border"
        />
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          strokeWidth={strokeWidth}
          stroke="currentColor"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - fraction)}
          className={cn(
            'transition-[stroke-dashoffset,color] duration-200 ease-linear',
            urgent ? 'text-fuchsia' : 'text-lime',
          )}
        />
      </svg>
      {/* The last five seconds: each new number lands a size bigger, then settles. */}
      <span
        key={urgent ? seconds : 'calm'}
        className={cn(
          'data text-[1.5em] leading-none font-semibold',
          urgent && 'timer-tick text-error-ink',
        )}
      >
        {seconds}
      </span>
    </div>
  );
}
