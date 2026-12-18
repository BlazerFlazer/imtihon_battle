import type { Transition } from 'framer-motion';

/**
 * Motion tokens: every animation in the app takes its timing from here.
 *
 * Springs for anything that moves (they can be interrupted and turn around from where they are);
 * durations and the ease-out curve for opacity, blur and colour. Leaving is quicker than arriving:
 * use `exit()` to get ~65% of an entrance.
 */
export const spring = {
  /** Buttons, icons, checkboxes. */
  snappy: { type: 'spring', stiffness: 500, damping: 30 },
  /** Cards, menus, dialogs. */
  smooth: { type: 'spring', stiffness: 260, damping: 26 },
  /** Success and rewards: a small overshoot. */
  bouncy: { type: 'spring', stiffness: 380, damping: 15 },
} satisfies Record<string, Transition>;

/** Seconds, as Framer Motion expects. */
export const duration = { fast: 0.12, base: 0.2, slow: 0.32 } as const;

export const ease = { out: [0.22, 1, 0.36, 1] } as const;

/** A tween with the shared curve. */
export function tween(seconds: number = duration.base, delay = 0): Transition {
  return { type: 'tween', duration: seconds, ease: ease.out, delay };
}

/** An exit is ~65% of the entrance it undoes. */
export function exit(seconds: number = duration.base): Transition {
  return { type: 'tween', duration: seconds * 0.65, ease: ease.out };
}

/** The soft blur used for text and icons that swap. */
export const blur = { soft: 'blur(4px)', strong: 'blur(10px)', none: 'blur(0px)' } as const;
