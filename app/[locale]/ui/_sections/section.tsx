import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface SectionProps {
  id: string;
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}

/** A section of the kit: a full-width rule above, the heading in narrow capitals, no box. */
export function Section({ id, title, description, children, className }: SectionProps) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={cn('scroll-mt-24 border-t-2 border-border-strong pt-6', className)}
    >
      <header className="mb-8 max-w-prose">
        <h2 id={`${id}-title`} className="title text-4xl">
          {title}
        </h2>
        {description ? <p className="mt-4 text-base text-ink-soft">{description}</p> : null}
      </header>
      <div className="flex flex-col gap-12">{children}</div>
    </section>
  );
}

/** One specimen: a small plain label, then the thing itself. */
export function Specimen({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-col gap-4', className)}>
      <h3 className="font-sans text-sm font-semibold text-ink-soft">{label}</h3>
      {children}
    </div>
  );
}

/** The same content on a white and on a forest screen: side by side, or one under the other. */
export function OnBoth({ children, stack }: { children: ReactNode; stack?: boolean }) {
  return (
    <div className={cn('grid grid-cols-1', !stack && 'lg:grid-cols-2')}>
      <div className="light bg-background p-6 text-foreground outline outline-border">
        {children}
      </div>
      <div className="dark bg-background p-6 text-foreground">{children}</div>
    </div>
  );
}
