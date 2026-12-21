import { cn } from '@/lib/utils';

/** Where the bar's last stretch starts: from here on it is lime and pulses once. */
const TAIL_FROM = 0.8;

/**
 * Progress towards a goal (daily questions, the next level). The last 20% is drawn in lime and
 * pulses once when the page opens, so being nearly there is visible at a glance.
 */
export function GoalBar({
  value,
  max,
  label,
  className,
}: {
  value: number;
  max: number;
  label: string;
  className?: string;
}) {
  const ratio = max > 0 ? Math.min(1, Math.max(0, value / max)) : 0;
  const tail = Math.max(0, ratio - TAIL_FROM);
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={Math.min(value, max)}
      className={cn(
        'relative h-3 w-full overflow-hidden rounded-xs border border-border-strong bg-background',
        className,
      )}
    >
      <div
        className="absolute inset-y-0 left-0 bg-forest transition-[width] duration-500 ease-out-soft dark:bg-lime"
        style={{ width: `${Math.min(ratio, TAIL_FROM) * 100}%` }}
      />
      {tail > 0 ? (
        <div
          className="goal-tail absolute inset-y-0 border-l border-border-strong bg-lime"
          style={{ left: `${TAIL_FROM * 100}%`, width: `${tail * 100}%` }}
        />
      ) : null}
    </div>
  );
}
