import type { ReactNode } from 'react';
import { InkArrow } from '@/components/ink/marks';
import { cn } from '@/lib/utils';

/**
 * A handwritten note in the margin with an arrow, in blue pen. Used sparingly on the landing.
 * `arrow` says where the arrow points from the note.
 */
export function MarginNote({
  children,
  arrow = 'right',
  className,
}: {
  children: ReactNode;
  arrow?: 'right' | 'left' | 'down' | 'none';
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-flex items-end gap-1 font-hand text-[1.35rem] leading-none text-primary-ink',
        arrow === 'left' && 'flex-row-reverse',
        arrow === 'down' && 'flex-col items-start',
        className,
      )}
    >
      <span className="max-w-56 -rotate-2">{children}</span>
      {arrow === 'none' ? null : (
        <InkArrow
          className={cn(
            'h-7 w-14 shrink-0',
            arrow === 'left' && '-scale-x-100',
            arrow === 'down' && 'ml-6 rotate-70',
          )}
        />
      )}
    </span>
  );
}
