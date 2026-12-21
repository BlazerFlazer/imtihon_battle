'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { useEffect } from 'react';
import { useHaptics } from '@/lib/haptics/context';
import { duration, spring } from '@/lib/motion';

/** During a question: the next correct answer is worth ×N, a lime strip and a small tag. */
export function ComboNext({ multiplier }: { multiplier: number }) {
  const t = useTranslations('battle.round');
  return (
    <>
      <span className="rounded-xs bg-lime px-2 py-0.5 data text-sm font-semibold text-forest">
        {t('combo', { x: multiplier })}
        <span className="sr-only">. {t('comboNext', { x: multiplier })}</span>
      </span>
      <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1.5 bg-lime" />
    </>
  );
}

/**
 * After the answer: "KOMBO ×2" (or ×3) pops in when a run pays out; a broken run's label falls
 * away. Rare enough to be loud, so it gets the bounce and the haptic.
 */
export function ComboVerdict({ multiplier, broken }: { multiplier: number; broken: boolean }) {
  const t = useTranslations('battle.round');
  const reduceMotion = useReducedMotion();
  const haptics = useHaptics();
  const paid = multiplier > 1;
  useEffect(() => {
    if (paid) haptics.notify('success');
  }, [paid, haptics]);

  if (paid) {
    return (
      <motion.p
        role="status"
        initial={reduceMotion ? { opacity: 0 } : { opacity: 0, scale: 1.6, rotate: -4 }}
        animate={{ opacity: 1, scale: 1, rotate: -2 }}
        transition={reduceMotion ? { duration: duration.base } : spring.bouncy}
        className="self-start rounded-xs border-2 border-forest bg-lime px-4 py-1 title text-4xl text-forest"
      >
        {t('combo', { x: multiplier })}
      </motion.p>
    );
  }
  if (broken) {
    return (
      <p role="status" className="combo-fall self-start title text-2xl text-ink-soft line-through">
        {t('comboLost')}
      </p>
    );
  }
  return null;
}
