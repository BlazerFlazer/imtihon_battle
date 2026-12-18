import type { HTMLAttributes, TdHTMLAttributes, ThHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

/*
 * Tables are ruled, not boxed: a 2px rule in the text colour under the header, 1px rules
 * between rows, no corners, no zebra. Numbers sit right-aligned in mono so they line up.
 */
export function Table({ className, ...props }: HTMLAttributes<HTMLTableElement>) {
  return (
    <div className="w-full overflow-x-auto">
      <table className={cn('w-full border-collapse text-left text-base', className)} {...props} />
    </div>
  );
}

export function TableHeader({ className, ...props }: HTMLAttributes<HTMLTableSectionElement>) {
  return <thead className={cn('border-b-2 border-border-strong', className)} {...props} />;
}

export function TableBody({ className, ...props }: HTMLAttributes<HTMLTableSectionElement>) {
  return <tbody className={cn('[&>tr]:border-b [&>tr]:border-border', className)} {...props} />;
}

interface TableRowProps extends HTMLAttributes<HTMLTableRowElement> {
  /** The viewer's own row (my place in the ranking): a lime wash. */
  mine?: boolean;
}

export function TableRow({ className, mine, ...props }: TableRowProps) {
  return (
    <tr
      className={cn('transition-colors duration-100', mine && 'bg-primary-soft', className)}
      {...props}
    />
  );
}

interface CellAlign {
  /** Right-aligned mono figures. */
  numeric?: boolean;
}

export function TableHead({
  className,
  numeric,
  ...props
}: ThHTMLAttributes<HTMLTableCellElement> & CellAlign) {
  return (
    <th
      scope="col"
      className={cn(
        'h-10 pr-4 align-bottom text-sm font-semibold whitespace-nowrap text-ink-soft last:pr-0',
        numeric && 'text-right',
        className,
      )}
      {...props}
    />
  );
}

export function TableCell({
  className,
  numeric,
  ...props
}: TdHTMLAttributes<HTMLTableCellElement> & CellAlign) {
  return (
    <td
      className={cn(
        'h-12 py-2 pr-4 align-middle last:pr-0',
        numeric && 'text-right data',
        className,
      )}
      {...props}
    />
  );
}
