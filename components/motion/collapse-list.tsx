'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';
import { spring } from '@/lib/motion';

/**
 * A list whose rows leave properly: a removed row flushes red, slides off to the side into a
 * blur, and only then do the rows below close the gap. Rows may be rendered on the server: pass
 * them as `items` with stable keys; each is wrapped in an `<li>`.
 */
export function CollapseList({
  items,
  className,
  itemClassName,
}: {
  items: { key: string; node: ReactNode }[];
  className?: string;
  itemClassName?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <ul className={className}>
      <AnimatePresence initial={false}>
        {items.map(({ key, node }) => (
          <motion.li
            key={key}
            layout={reduce ? false : 'position'}
            className={itemClassName}
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0, x: 0 }}
            exit={
              reduce
                ? { opacity: 0, transition: { duration: 0.15 } }
                : {
                    backgroundColor: [
                      'rgba(229, 72, 77, 0)',
                      'rgba(229, 72, 77, 0.2)',
                      'rgba(229, 72, 77, 0.2)',
                    ],
                    x: [0, 0, 96],
                    opacity: [1, 1, 0],
                    filter: ['blur(0px)', 'blur(0px)', 'blur(4px)'],
                    transition: { duration: 0.36, times: [0, 0.3, 1], ease: [0.22, 1, 0.36, 1] },
                  }
            }
            transition={spring.smooth}
            style={{ borderRadius: 8 }}
          >
            {node}
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
