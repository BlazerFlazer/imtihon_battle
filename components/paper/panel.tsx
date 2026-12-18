import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface PanelProps {
  title?: ReactNode;
  /** Right side of the title row, usually a `link-ink` link. */
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  /** Kept for old call sites; a section is never boxed now. */
  variant?: 'sheet' | 'outlined' | 'sticker';
  tilt?: 'left' | 'right';
  tape?: boolean;
  /** Accessible id for the heading. */
  id?: string;
}

/** One section of a page: a 2px rule on top, the heading under it. No box, no shadow. */
export function Panel({ title, action, children, className, id }: PanelProps) {
  return (
    <section
      aria-labelledby={title && id ? id : undefined}
      className={cn('border-t-2 border-border-strong pt-4', className)}
    >
      {title || action ? (
        <div className="flex items-baseline justify-between gap-4">
          {title ? (
            <h2 id={id} className="title text-2xl">
              {title}
            </h2>
          ) : (
            <span />
          )}
          {action ? <div className="shrink-0 text-sm">{action}</div> : null}
        </div>
      ) : null}
      {children}
    </section>
  );
}

/** Rows of a list: separated by 1px rules. */
export const ruledRow = 'border-b border-border last:border-b-0';
