'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';
import { blur, duration, exit, spring } from '@/lib/motion';
import { cn } from '@/lib/utils';

/**
 * A label that changes state ("Check" → "Checking…" → "Next"): the old text leaves upward into a
 * blur, the new one rises out of a blur, and the width follows with a spring instead of jumping.
 * `swapKey` decides when it is a new label (defaults to the text itself).
 */
export function SwapText({
  children,
  swapKey,
  className,
}: {
  children: ReactNode;
  swapKey?: string | number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const key = swapKey ?? (typeof children === 'string' ? children : undefined);

  return (
    <motion.span
      layout={!reduce}
      transition={spring.snappy}
      className={cn('relative inline-flex items-center justify-center overflow-hidden', className)}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={key}
          layout="position"
          className="inline-flex items-center gap-2 whitespace-nowrap"
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: '70%', filter: blur.soft }}
          animate={{ opacity: 1, y: 0, filter: blur.none }}
          exit={
            reduce
              ? { opacity: 0, transition: exit(duration.base) }
              : { opacity: 0, y: '-70%', filter: blur.soft, transition: exit(duration.base) }
          }
          transition={reduce ? { duration: duration.base } : spring.snappy}
        >
          {children}
        </motion.span>
      </AnimatePresence>
    </motion.span>
  );
}
