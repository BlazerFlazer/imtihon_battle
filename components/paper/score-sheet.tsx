import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface ScoreItem {
  label: ReactNode;
  /** The number or short word. */
  value: ReactNode;
  /** Ignored: the scoreboard carries no icons. Kept for old call sites. */
  icon?: ReactNode;
  /** A line under the value: a progress bar, a hint, a link. */
  footer?: ReactNode;
  /** Numbers are mono; a word in place of a number ("Unlimited") is set in the display face. */
  face?: 'mono' | 'word';
}

const columnClass = {
  2: 'sm:grid-cols-2',
  3: 'sm:grid-cols-3',
  4: 'sm:grid-cols-2 lg:grid-cols-4',
} as const;

/**
 * A scoreboard strip: a 2px rule above, cells split by 1px rules, large mono figures with a
 * small label. Replaces rows of identical stat cards.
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
    <section aria-label={label} className={cn('border-y-2 border-border-strong', className)}>
      {/* Each cell draws a left rule; the grid is pulled left by the rule so the first is hidden. */}
      <dl
        className={cn(
          '-ml-px grid overflow-hidden',
          dense ? 'grid-cols-2' : 'grid-cols-1',
          columnClass[columns],
        )}
      >
        {items.map((item, index) => (
          <div
            key={index}
            className="-mb-px flex min-w-0 flex-col border-b border-l border-border px-4 py-4"
          >
            <dt className="text-sm text-ink-soft">{item.label}</dt>
            <dd
              className={cn(
                'mt-2 leading-none',
                item.face === 'word' ? 'title text-4xl' : 'data text-3xl font-semibold',
              )}
            >
              {item.value}
            </dd>
            {item.footer ? <dd className="mt-auto pt-4 text-sm">{item.footer}</dd> : null}
          </div>
        ))}
      </dl>
    </section>
  );
}
