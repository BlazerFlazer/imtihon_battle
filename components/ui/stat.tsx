import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

const sizes = {
  md: 'text-3xl',
  lg: 'text-4xl',
  xl: 'text-5xl sm:text-6xl',
} as const;

interface StatProps {
  label: string;
  value: ReactNode;
  /** A short unit after the number ("XP", "soʻm"). */
  unit?: string;
  size?: keyof typeof sizes;
  /** mono for live data (timer, score, room code); display for headline figures (place, level). */
  face?: 'mono' | 'display';
  /** Lime figure: the one number that matters on the screen (points). */
  accent?: boolean;
  className?: string;
}

/**
 * A big number with its label under it: the scoreboard figure that leads a screen.
 * Renders a dt/dd pair: put Stats inside a <dl>.
 */
export function Stat({
  label,
  value,
  unit,
  size = 'md',
  face = 'display',
  accent,
  className,
}: StatProps) {
  return (
    <div className={cn('flex flex-col-reverse gap-2', className)}>
      <dt className="text-sm text-ink-soft">{label}</dt>
      <dd
        className={cn(
          'flex items-baseline gap-2 leading-none tabular-nums',
          face === 'mono' ? 'data font-semibold' : 'title',
          sizes[size],
          accent && 'text-primary-ink',
        )}
      >
        {value}
        {unit ? (
          <span className="font-sans text-base font-semibold normal-case">{unit}</span>
        ) : null}
      </dd>
    </div>
  );
}
