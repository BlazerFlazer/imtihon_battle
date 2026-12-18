import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
  /** Former illustration slot; no longer drawn. Remove at call sites as screens are redrawn. */
  art?: ReactNode;
  title: string;
  /** A short second line under the title. */
  note?: string;
  description?: string;
  /** One action. */
  action?: ReactNode;
  className?: string;
}

/** A short, concrete line and one action. No illustration. Left-aligned like the rest. */
export function EmptyState({ title, note, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-start gap-2 py-8', className)}>
      <h3 className="text-xl text-balance">{title}</h3>
      {note ? <p className="text-base font-semibold text-foreground">{note}</p> : null}
      {description ? (
        <p className="max-w-prose text-base text-pretty text-ink-soft">{description}</p>
      ) : null}
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
