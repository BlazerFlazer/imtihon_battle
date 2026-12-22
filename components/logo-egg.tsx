'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { Mashal } from '@/components/mashal';
import { ease } from '@/lib/motion';

const CLICKS = 10;
/** The clicks have to come within this window of each other. */
const GAP_MS = 1500;

// Kept across page changes: a click on the logo may navigate and remount the header.
let clicks = 0;
let lastClick = 0;

/**
 * Ten quick clicks on the logo: Mashʼal pops out beside it and does a somersault. The tenth click
 * stays on the page so the trick is not cut short by a navigation.
 */
export function LogoEgg() {
  const anchor = useRef<HTMLSpanElement>(null);
  const reduceMotion = useReducedMotion();
  const [flip, setFlip] = useState(0);

  useEffect(() => {
    const link = anchor.current?.closest('a');
    if (!link) return;
    const onClick = (event: MouseEvent) => {
      const now = Date.now();
      clicks = now - lastClick < GAP_MS ? clicks + 1 : 1;
      lastClick = now;
      if (clicks < CLICKS) return;
      clicks = 0;
      event.preventDefault();
      setFlip((count) => count + 1);
    };
    link.addEventListener('click', onClick, { capture: true });
    return () => link.removeEventListener('click', onClick, { capture: true });
  }, []);

  useEffect(() => {
    if (!flip) return;
    const hide = window.setTimeout(() => setFlip(0), 1400);
    return () => window.clearTimeout(hide);
  }, [flip]);

  return (
    <span ref={anchor} aria-hidden="true" className="pointer-events-none absolute top-0 -right-10">
      <AnimatePresence>
        {flip ? (
          <motion.span
            key={flip}
            className="block size-9"
            initial={{ opacity: 0, y: 0, rotate: 0 }}
            animate={
              reduceMotion
                ? { opacity: [0, 1, 1, 0] }
                : { opacity: [0, 1, 1, 0], y: [0, -26, 0, 0], rotate: [0, 180, 360, 360] }
            }
            transition={{ duration: 1.2, times: [0, 0.35, 0.7, 1], ease: ease.out }}
          >
            <Mashal streak={30} label="" className="h-9 w-7" />
          </motion.span>
        ) : null}
      </AnimatePresence>
    </span>
  );
}
