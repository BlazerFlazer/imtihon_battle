'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';
import { blur, duration, exit, spring } from '@/lib/motion';
import { cn } from '@/lib/utils';

/**
 * One icon turns into another (copy → tick, menu → cross): the old one shrinks into a blur, the
 * new one comes out of it with a small turn. Give each icon its own `swapKey`.
 */
export function IconSwap({
  swapKey,
  children,
  className,
}: {
  swapKey: string;
  children: ReactNode;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <span className={cn('relative inline-grid place-items-center', className)} aria-hidden="true">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={swapKey}
          className="inline-grid place-items-center"
          initial={
            reduce ? { opacity: 0 } : { opacity: 0, scale: 0.4, rotate: -60, filter: blur.soft }
          }
          animate={{ opacity: 1, scale: 1, rotate: 0, filter: blur.none }}
          exit={
            reduce
              ? { opacity: 0, transition: exit(duration.base) }
              : { opacity: 0, scale: 0.4, filter: blur.soft, transition: exit(duration.base) }
          }
          transition={reduce ? { duration: duration.base } : spring.snappy}
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
