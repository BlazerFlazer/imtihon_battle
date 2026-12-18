import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface PageHeaderProps {
  title: ReactNode;
  /** A short second line: one fact about the page (a count, a status). */
  note?: ReactNode;
  /** Plain explanatory text, when the page needs a real sentence of context. */
  description?: ReactNode;
  /** Buttons on the right (below the title on phones). */
  actions?: ReactNode;
  className?: string;
}

/** Page title for the signed-in pages: narrow capitals on the left, the actions on the right. */
export function PageHeader({ title, note, description, actions, className }: PageHeaderProps) {
  return (
    <header className={cn('flex flex-wrap items-end justify-between gap-x-6 gap-y-4', className)}>
      <div className="min-w-0">
        <h1 className="title text-[2.5rem] text-balance sm:text-4xl">{title}</h1>
        {note ? <p className="mt-2 text-base font-semibold text-foreground">{note}</p> : null}
        {description ? (
          <p className="mt-2 max-w-prose text-base text-pretty text-ink-soft">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
    </header>
  );
}
