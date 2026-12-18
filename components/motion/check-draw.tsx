'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { blur, ease, spring } from '@/lib/motion';
import { cn } from '@/lib/utils';

/**
 * A tick that draws itself: the circle is traced first, then the check is written into it.
 * `size="lg"` is the success screen: it also lands out of a strong blur with a small overshoot.
 * Colour comes from `currentColor` (green for "correct", the pen for "done").
 */
export function CheckDraw({
  size = 'md',
  circle = true,
  delay = 0,
  className,
  label,
}: {
  size?: 'sm' | 'md' | 'lg';
  circle?: boolean;
  delay?: number;
  className?: string;
  /** Accessible name; without it the tick is decorative. */
  label?: string;
}) {
  const reduce = useReducedMotion();
  const px = size === 'lg' ? 96 : size === 'md' ? 40 : 20;
  const stroke = size === 'lg' ? 3.2 : size === 'md' ? 2.6 : 2.4;
  const draw = (start: number, seconds: number) =>
    reduce
      ? { duration: 0 }
      : {
          pathLength: { delay: delay + start, duration: seconds, ease: ease.out },
          opacity: { delay: delay + start, duration: 0.01 },
        };

  return (
    <motion.svg
      viewBox="0 0 48 48"
      width={px}
      height={px}
      fill="none"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn('shrink-0', className)}
      initial={size === 'lg' && !reduce ? { scale: 0.6, opacity: 0, filter: blur.strong } : false}
      animate={{ scale: 1, opacity: 1, filter: blur.none }}
      transition={{ ...spring.bouncy, delay }}
    >
      {circle ? (
        <motion.circle
          cx="24"
          cy="24"
          r="20"
          stroke="currentColor"
          strokeWidth={stroke}
          strokeLinecap="round"
          // Start at the top and go clockwise, like a pen.
          transform="rotate(-90 24 24)"
          initial={reduce ? false : { pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={draw(0, 0.32)}
        />
      ) : null}
      <motion.path
        d="M14.5 24.5l6.5 6.5 13-14"
        stroke="currentColor"
        strokeWidth={stroke + 0.6}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reduce ? false : { pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={draw(circle ? 0.26 : 0, 0.24)}
      />
    </motion.svg>
  );
}
