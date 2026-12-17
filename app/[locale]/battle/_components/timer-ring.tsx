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
  const start = Date.parse(startsAt);
  const end = Date.parse(deadline);
  const left = Math.max(0, Math.min(end - now, end - start));
  const seconds = Math.ceil(left / 1000);
  const fraction = end > start ? left / (end - start) : 0;
  const radius = 50 - strokeWidth / 2;
  const circumference = 2 * Math.PI * radius;
  // Blue pen while there is time, the marker when it gets close, red pen at the end.
  const tone = seconds <= 3 ? 'text-check' : seconds <= 5 ? 'text-[#e0a400]' : 'text-primary-ink';

  return (
    <div
      className={cn('relative grid size-16 shrink-0 place-items-center', className)}
      role="timer"
      aria-label={`Qolgan vaqt: ${seconds} soniya`}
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
          strokeLinecap="round"
          stroke="currentColor"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - fraction)}
          className={cn('transition-[stroke-dashoffset,color] duration-200 ease-linear', tone)}
        />
      </svg>
      <span
        className={cn(
          'font-display text-[1.5em] leading-none tabular-nums',
          seconds <= 3 && 'text-error-ink',
        )}
      >
        {seconds}
      </span>
    </div>
  );
}
