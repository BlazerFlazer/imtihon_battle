'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { useEffect, useState, type ReactNode } from 'react';
import { usePathname } from '@/i18n/navigation';
import { spring, tween } from '@/lib/motion';

/** The Mini App's tabs, left to right as in the bottom bar. */
const TABS = ['/dashboard', '/practice', '/battle', '/leaderboard', '/profile'];

/** The tab shown before this one (kept across page changes, which remount the page). */
let previousTab = -1;

/**
 * In the Mini App, moving between tabs slides the screen in from the side of the new tab:
 * right for a tab further along the bar, left for one before it. Elsewhere nothing moves.
 */
export function TabSlide({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const tab = TABS.indexOf(pathname);
  // Decided once, when the screen appears: later renders of the same page never move it again.
  const [direction] = useState(() => {
    const inMiniApp =
      typeof document !== 'undefined' && document.documentElement.classList.contains('tma');
    return inMiniApp && tab >= 0 && previousTab >= 0 && tab !== previousTab
      ? Math.sign(tab - previousTab)
      : 0;
  });

  useEffect(() => {
    if (tab >= 0) previousTab = tab;
  }, [tab]);

  // Always the same wrapper, so the page inside is never remounted by this component.
  return (
    <motion.div
      initial={
        direction === 0 ? false : reduceMotion ? { opacity: 0 } : { x: direction * 32, opacity: 0 }
      }
      animate={{ x: 0, opacity: 1 }}
      transition={reduceMotion ? tween() : spring.smooth}
    >
      {children}
    </motion.div>
  );
}
