import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
  /** An emoji or a small illustration. */
  art: ReactNode;
  title: string;
  /** A short handwritten line under the title, in the red pen of the examiner. */
  note?: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({ art, title, note, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center gap-3 px-6 py-10 text-center', className)}>
      {/* A rubber stamp: ink ring over halftone dots. */}
      <div
        aria-hidden="true"
        className="relative mb-2 grid size-20 -rotate-3 place-items-center rounded-full border-2 border-edge bg-paper-2 text-[2.5rem] leading-none"
      >
        <span className="absolute inset-1 rounded-full bg-halftone text-primary/35" />
        <span className="relative">{art}</span>
      </div>
      <h3 className="text-lg text-balance">{title}</h3>
      {note ? (
        <p className="-mt-1 font-hand text-xl leading-tight text-primary-ink">{note}</p>
      ) : null}
      {description ? (
        <p className="max-w-sm text-base text-pretty text-ink-soft">{description}</p>
      ) : null}
      {action ? <div className="mt-3">{action}</div> : null}
    </div>
  );
}
