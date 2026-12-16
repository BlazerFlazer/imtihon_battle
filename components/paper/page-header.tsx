import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface PageHeaderProps {
  title: ReactNode;
  /** A short line in the margin, written in pen (Caveat). Use it instead of a grey subtitle. */
  note?: ReactNode;
  /** Plain explanatory text, when the page needs a real sentence of context. */
  description?: ReactNode;
  /** Buttons on the right (below the title on phones). */
  actions?: ReactNode;
  className?: string;
}

/** Page title for the signed-in pages: left-aligned, Unbounded, with an optional pen note. */
export function PageHeader({ title, note, description, actions, className }: PageHeaderProps) {
  return (
    <header className={cn('flex flex-wrap items-end justify-between gap-x-6 gap-y-4', className)}>
      <div className="min-w-0">
        <h1 className="font-display text-[1.75rem] leading-[1.15] sm:text-[2.25rem]">{title}</h1>
        {note ? (
          <p className="mt-1.5 font-hand text-xl leading-snug text-primary-ink">{note}</p>
        ) : null}
        {description ? (
          <p className="mt-2 max-w-prose text-base text-pretty text-ink-soft">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </header>
  );
}
