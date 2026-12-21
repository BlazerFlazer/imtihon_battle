'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { useEffect } from 'react';
import { useHaptics } from '@/lib/haptics/context';
import { blur, duration, exit, spring } from '@/lib/motion';

/** What the board shows `msLeft` before the first question: 3, 2, 1, then "Boshla!". */
function beat(msLeft: number): 3 | 2 | 1 | 0 {
  if (msLeft > 3000) return 3;
  if (msLeft > 2000) return 2;
  if (msLeft > 1000) return 1;
  return 0;
}

/**
 * "3, 2, 1, BOSHLA!" over the whole screen before the first question, on server time, so every
 * player sees the same number. Each number flies in past its size and leaves in a blur; "Boshla!"
 * comes with one short lime flash. The phone taps on every beat in the Mini App.
 */
export function StartCountdown({ startsAt, now }: { startsAt: string; now: number }) {
  const t = useTranslations('battle.round');
  const reduceMotion = useReducedMotion();
  const haptics = useHaptics();
  const current = beat(Date.parse(startsAt) - now);

  useEffect(() => {
    if (current === 0) haptics.impact('heavy');
    else haptics.impact('medium');
  }, [current, haptics]);

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center overflow-hidden bg-forest text-white"
      role="status"
      aria-live="assertive"
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={current}
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 1.9 }}
          animate={{ opacity: 1, scale: 1, filter: blur.none }}
          exit={
            reduceMotion
              ? { opacity: 0, transition: exit(duration.fast) }
              : { opacity: 0, scale: 0.7, filter: blur.strong, transition: exit(duration.slow) }
          }
          transition={reduceMotion ? { duration: duration.base } : spring.bouncy}
          className={
            current === 0
              ? 'title text-[min(28vw,12rem)] leading-none text-lime'
              : 'data text-[min(60vw,22rem)] leading-none font-semibold'
          }
        >
          {current === 0 ? t('go') : current}
        </motion.span>
      </AnimatePresence>
      {current === 0 ? (
        // One short lime flash on "Boshla!".
        <motion.span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-lime"
          initial={{ opacity: reduceMotion ? 0 : 0.55 }}
          animate={{ opacity: 0 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
        />
      ) : null}
    </div>
  );
}
