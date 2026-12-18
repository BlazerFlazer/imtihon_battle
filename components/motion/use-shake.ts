'use client';

import { useAnimationControls, useReducedMotion } from 'framer-motion';
import { useCallback } from 'react';
import { useHaptics } from '@/lib/haptics/context';

/**
 * "No": a horizontal shake that dies out (10 → 6 → 3 px → still) in ~350 ms, with the error
 * haptic in the Mini App. Put `controls` on a motion element and call `shake()`.
 */
export function useShake() {
  const controls = useAnimationControls();
  const reduce = useReducedMotion();
  const haptics = useHaptics();
  const shake = useCallback(() => {
    haptics.notify('error');
    if (reduce) return;
    void controls.start({
      x: [0, -10, 10, -6, 6, -3, 3, 0],
      transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
    });
  }, [controls, haptics, reduce]);
  return { controls, shake };
}
