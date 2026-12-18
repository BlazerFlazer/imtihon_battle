'use client';

import { motion } from 'framer-motion';
import { useEffect, type ReactNode } from 'react';
import { useShake } from './use-shake';

/**
 * Shakes its child "no" whenever an error appears or `shakeKey` changes (a repeated wrong
 * submit), with the error haptic in the Mini App.
 */
export function ErrorShake({
  error,
  shakeKey,
  children,
  className,
}: {
  error?: string;
  shakeKey?: number;
  children: ReactNode;
  className?: string;
}) {
  const { controls, shake } = useShake();
  useEffect(() => {
    if (error) shake();
    // Only a new error (or a new attempt) shakes, not every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [error, shakeKey]);
  return (
    <motion.div animate={controls} className={className}>
      {children}
    </motion.div>
  );
}
