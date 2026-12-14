import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
  /** An emoji or a small illustration. */
  art: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({ art, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center gap-3 px-6 py-10 text-center', className)}>
      <div
        aria-hidden="true"
        className="mb-2 grid size-20 place-items-center rounded-card bg-primary-soft text-[2.5rem] leading-none"
      >
        {art}
      </div>
      <h3 className="text-lg font-extrabold text-balance">{title}</h3>
      {description ? (
        <p className="max-w-sm text-base text-pretty text-muted-foreground">{description}</p>
      ) : null}
      {action ? <div className="mt-3">{action}</div> : null}
    </div>
  );
}
