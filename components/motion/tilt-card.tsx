'use client';

import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import { useEffect, useState, type PointerEvent, type ReactNode } from 'react';
import { useInMiniApp } from '@/lib/tma/mini-app';
import { cn } from '@/lib/utils';

const tiltSpring = { stiffness: 260, damping: 22, mass: 0.6 };

/**
 * A premium card you can turn in the light: it leans toward the cursor (up to ~9°), a soft glare
 * follows the pointer across it, and its shadow slides the other way. Leaving springs it back.
 * Off on touch screens, in the Mini App and for reduced motion: there it is a flat card.
 */
export function TiltCard({
  children,
  className,
  max = 9,
  shadow: withShadow = true,
  radius = 'rounded-card',
}: {
  children: ReactNode;
  className?: string;
  /** Largest lean in degrees: 9 for the PRO card, less for cards in a grid. */
  max?: number;
  /** Draw the moving hard shadow (off when the card has its own). */
  shadow?: boolean;
  radius?: string;
}) {
  const reduce = useReducedMotion();
  const inMiniApp = useInMiniApp();
  const [canHover, setCanHover] = useState(false);
  useEffect(() => {
    const query = matchMedia('(hover: hover) and (pointer: fine)');
    setCanHover(query.matches);
    const update = () => setCanHover(query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);
  const enabled = canHover && !inMiniApp && !reduce;

  // Pointer position over the card, 0…1 on each axis; 0.5 is the middle.
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const sx = useSpring(px, tiltSpring);
  const sy = useSpring(py, tiltSpring);
  const rotateY = useTransform(sx, [0, 1], [-max, max]);
  const rotateX = useTransform(sy, [0, 1], [max, -max]);
  const glareX = useTransform(sx, [0, 1], ['0%', '100%']);
  const glareY = useTransform(sy, [0, 1], ['0%', '100%']);
  const shadowX = useTransform(sx, [0, 1], [10, -2]);
  const shadowY = useTransform(sy, [0, 1], [12, 2]);
  const glare = useMotionTemplate`radial-gradient(circle at ${glareX} ${glareY}, rgba(255,255,255,0.45), rgba(255,255,255,0) 55%)`;
  const shadow = useMotionTemplate`${shadowX}px ${shadowY}px 0 var(--edge)`;
  const [hovering, setHovering] = useState(false);

  if (!enabled) return <div className={cn('h-full', className)}>{children}</div>;

  const move = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    px.set((event.clientX - rect.left) / rect.width);
    py.set((event.clientY - rect.top) / rect.height);
  };
  const leave = () => {
    px.set(0.5);
    py.set(0.5);
    setHovering(false);
  };

  return (
    <div className={cn('h-full [perspective:800px]', className)}>
      <motion.div
        onPointerMove={move}
        onPointerEnter={() => setHovering(true)}
        onPointerLeave={leave}
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        className={cn('relative h-full', radius)}
      >
        {withShadow ? (
          <motion.div
            aria-hidden="true"
            className={cn('pointer-events-none absolute inset-0 -z-10', radius)}
            style={{ boxShadow: shadow }}
          />
        ) : null}
        {children}
        <motion.div
          aria-hidden="true"
          className={cn('pointer-events-none absolute inset-0 mix-blend-soft-light', radius)}
          style={{ backgroundImage: glare }}
          animate={{ opacity: hovering ? 1 : 0 }}
          transition={{ duration: 0.2 }}
        />
      </motion.div>
    </div>
  );
}
