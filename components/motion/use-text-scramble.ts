'use client';

import { useReducedMotion } from 'framer-motion';
import { useEffect, useState } from 'react';

const GLYPHS = '0123456789#*?%&@';

/**
 * Text that decodes itself: every character flickers through random glyphs and they settle left
 * to right on the real ones (~500 ms). Returns the characters with a `settled` flag so unsettled
 * ones can be tinted. Spaces never flicker. Runs once per `text`; reduced motion shows it as is.
 */
export function useTextScramble(text: string, { durationMs = 500, delayMs = 0 } = {}) {
  const reduce = useReducedMotion();
  const [frame, setFrame] = useState<{ char: string; settled: boolean }[]>(() =>
    [...text].map((char) => ({ char, settled: true })),
  );

  useEffect(() => {
    const chars = [...text];
    if (reduce) {
      setFrame(chars.map((char) => ({ char, settled: true })));
      return;
    }
    let raf = 0;
    let start = 0;
    const step = (now: number) => {
      if (!start) start = now + delayMs;
      const elapsed = Math.max(0, now - start);
      // Each character settles at its own moment, spread over the duration, left to right.
      const next = chars.map((char, index) => {
        const settleAt = ((index + 1) / chars.length) * durationMs;
        if (char === ' ' || elapsed >= settleAt) return { char, settled: true };
        return { char: GLYPHS[Math.floor(Math.random() * GLYPHS.length)] ?? char, settled: false };
      });
      setFrame(next);
      if (elapsed < durationMs) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [text, durationMs, delayMs, reduce]);

  return frame;
}
