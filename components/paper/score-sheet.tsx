import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface ScoreItem {
  /** Short label, handwritten. */
  label: ReactNode;
  /** The number or word, written in pen. */
  value: ReactNode;
  icon?: ReactNode;
  /** A line under the value: a progress ruler, a hint, a link. */
  footer?: ReactNode;
}

const columnClass = {
  2: 'sm:grid-cols-2',
  3: 'sm:grid-cols-3',
  4: 'sm:grid-cols-2 lg:grid-cols-4',
} as const;

/**
 * Stats as the score box of an exam sheet: one printed frame split by dashed rules, values
 * filled in by pen. Replaces rows of identical stat cards.
 */
export function ScoreSheet({
  items,
  label,
  dense = false,
  className,
}: {
  items: ScoreItem[];
  /** Accessible name of the group. */
  label: string;
  /** Short values (numbers, no footers): keep two columns even on a phone. */
  dense?: boolean;
  className?: string;
}) {
  const columns = Math.min(4, Math.max(2, items.length)) as 2 | 3 | 4;
  return (
    <section
      aria-label={label}
      className={cn(
        'overflow-hidden rounded-card border-2 border-border-strong bg-card shadow-(--elev-sticker)',
        className,
      )}
    >
      {/* Every cell draws its right and bottom rule; the grid overhangs by the rule width so the
          outer frame hides the last ones, whatever the column count. */}
      <dl
        className={cn(
          '-mr-0.5 -mb-0.5 grid',
          dense ? 'grid-cols-2' : 'grid-cols-1',
          columnClass[columns],
        )}
      >
        {items.map((item, index) => (
          <div
            key={index}
            className="flex min-w-0 flex-col border-r-2 border-b-2 border-dashed border-border p-4"
          >
            <dt className="flex items-center gap-1.5 font-hand text-lg leading-none text-ink-soft [&_svg]:size-4 [&_svg]:shrink-0">
              {item.icon}
              {item.label}
            </dt>
            <dd className="mt-2 font-display text-2xl leading-tight text-primary-ink tabular-nums">
              {item.value}
            </dd>
            {item.footer ? <dd className="mt-auto pt-3 text-xs">{item.footer}</dd> : null}
          </div>
        ))}
      </dl>
    </section>
  );
}
