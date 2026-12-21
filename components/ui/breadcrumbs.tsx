'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { useState } from 'react';
import { Link } from '@/i18n/navigation';
import { spring } from '@/lib/motion';
import { cn } from '@/lib/utils';

export interface Crumb {
  label: string;
  /** Omitted for the current page (the last crumb). */
  href?: string;
}

/**
 * "DTM › Matematika › Kvadrat tenglamalar". Every level but the current one is a link; the
 * current level slides in from the right as you go deeper. A long path folds its middle into
 * "…", which opens the whole path when pressed.
 */
export function Breadcrumbs({
  items,
  label,
  expandLabel,
  maxVisible = 3,
  className,
}: {
  items: Crumb[];
  label: string;
  /** Accessible name of the "…" button. */
  expandLabel: string;
  maxVisible?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const [expanded, setExpanded] = useState(false);
  const folded = !expanded && items.length > maxVisible;
  const visible: (Crumb | 'fold')[] = folded
    ? [items[0]!, 'fold', ...items.slice(items.length - (maxVisible - 1))]
    : items;

  return (
    <nav aria-label={label} className={className}>
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-semibold">
        {visible.map((crumb, index) => {
          const last = index === visible.length - 1;
          return (
            <li
              key={crumb === 'fold' ? 'fold' : `${crumb.label}-${index}`}
              className="flex items-center gap-2"
            >
              {index > 0 ? (
                <span aria-hidden="true" className="text-ink-soft">
                  ›
                </span>
              ) : null}
              {crumb === 'fold' ? (
                <button
                  type="button"
                  onClick={() => setExpanded(true)}
                  aria-label={expandLabel}
                  className="min-h-8 cursor-pointer rounded-xs px-1 text-ink-soft hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
                >
                  …
                </button>
              ) : last || !crumb.href ? (
                <motion.span
                  aria-current={last ? 'page' : undefined}
                  className={cn(last ? 'text-foreground' : 'text-ink-soft')}
                  initial={last && !reduce ? { opacity: 0, x: 16 } : false}
                  animate={{ opacity: 1, x: 0 }}
                  transition={spring.smooth}
                >
                  {crumb.label}
                </motion.span>
              ) : (
                <Link
                  href={crumb.href}
                  className="inline-flex min-h-8 items-center rounded-xs text-ink-soft underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
                >
                  {crumb.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
