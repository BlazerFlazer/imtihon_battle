import type { ReactNode } from 'react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface PanelProps {
  title?: ReactNode;
  /** Right side of the title row, usually a `link-ink` link. */
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  variant?: 'sheet' | 'outlined' | 'sticker';
  tilt?: 'left' | 'right';
  tape?: boolean;
  /** Accessible id for the heading. */
  id?: string;
}

/** A sheet of paper holding one section of a page, with an Unbounded heading. */
export function Panel({
  title,
  action,
  children,
  className,
  variant = 'sheet',
  tilt,
  tape,
  id,
}: PanelProps) {
  return (
    <Card
      as="section"
      variant={variant}
      tilt={tilt}
      tape={tape}
      aria-labelledby={title && id ? id : undefined}
      className={cn('p-5 sm:p-6', className)}
    >
      {title || action ? (
        <div className="flex items-baseline justify-between gap-3">
          {title ? (
            <h2 id={id} className="text-lg">
              {title}
            </h2>
          ) : (
            <span />
          )}
          {action ? <div className="shrink-0 text-sm">{action}</div> : null}
        </div>
      ) : null}
      {children}
    </Card>
  );
}

/** Rows of a list on a sheet: separated by dashed rules, like answer lines. */
export const ruledRow = 'border-b border-dashed border-border last:border-b-0';
