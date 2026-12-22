'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { useHaptics } from '@/lib/haptics/context';
import { cn } from '@/lib/utils';

/** Shakes the whole page for a moment, as if the stamp hit the desk. Not for reduced motion. */
export function shakeScreen() {
  const root = document.documentElement;
  root.classList.remove('screen-shake');
  // Restart the animation if a second stamp lands quickly.
  void root.offsetWidth;
  root.classList.add('screen-shake');
  window.setTimeout(() => root.classList.remove('screen-shake'), 320);
}

/**
 * A rubber stamp: a double lime frame, tilted, that drops from above the page and lands with a
 * thud (a short screen shake and a heavy haptic). Reduced motion: it fades in.
 */
export function Stamp({
  label,
  name,
  delay = 0,
  className,
}: {
  label: string;
  name: string;
  delay?: number;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const haptics = useHaptics();
  return (
    <motion.div
      className={cn(
        'inline-flex -rotate-6 flex-col items-center gap-1 rounded-sm border-[3px] border-lime px-6 py-3 text-lime outline-1 outline-offset-[-9px] outline-lime outline-solid',
        className,
      )}
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 2.6, rotate: -14 }}
      animate={{ opacity: 1, scale: 1, rotate: -6 }}
      transition={
        reduceMotion
          ? { duration: 0.3, delay }
          : { duration: 0.24, delay, ease: [0.55, 0, 0.9, 0.4] }
      }
      onAnimationComplete={() => {
        if (reduceMotion) return;
        shakeScreen();
        haptics.impact('heavy');
      }}
    >
      <span className="text-xs font-semibold tracking-wide uppercase">{label}</span>
      <span className="title text-3xl leading-none text-balance sm:text-4xl">{name}</span>
    </motion.div>
  );
}
