'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from '@/components/icons';
import { useState, type InputHTMLAttributes, type Ref } from 'react';
import { Input } from '@/components/ui/input';
import { useHaptics } from '@/lib/haptics/context';
import { cn } from '@/lib/utils';

/**
 * An input with a "×" that clears it by dissolving the text left to right: each letter drifts
 * into a blur and fades, one after another, while the empty field (and its placeholder) is
 * already there underneath. `textClassName` must match the input's text styling so the ghost
 * letters sit exactly over the real ones.
 */
export function DissolveInput({
  value,
  onClear,
  clearLabel,
  className,
  textClassName,
  ...props
}: Omit<InputHTMLAttributes<HTMLInputElement>, 'value'> & {
  /** React 19 passes it through as a prop, down to the input. */
  ref?: Ref<HTMLInputElement>;
  value: string;
  onClear: () => void;
  clearLabel: string;
  textClassName?: string;
}) {
  const reduce = useReducedMotion();
  const haptics = useHaptics();
  const [ghost, setGhost] = useState<{ id: number; text: string } | null>(null);

  const clear = () => {
    if (!value) return;
    haptics.selection();
    if (!reduce) setGhost({ id: Date.now(), text: value });
    onClear();
  };

  return (
    <div className="relative">
      <Input value={value} className={cn('pr-11', className)} {...props} />
      <AnimatePresence>
        {ghost ? (
          <motion.span
            key={ghost.id}
            aria-hidden="true"
            className={cn(
              'pointer-events-none absolute inset-0 flex items-center px-1 pr-11 whitespace-pre',
              textClassName,
            )}
            exit={{ opacity: 0 }}
          >
            {[...ghost.text].map((char, index) => (
              <motion.span
                key={index}
                className="inline-block"
                initial={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                animate={{ opacity: 0, x: 6, y: -3, filter: 'blur(6px)' }}
                transition={{ duration: 0.26, delay: index * 0.025, ease: [0.22, 1, 0.36, 1] }}
                onAnimationComplete={
                  index === ghost.text.length - 1 ? () => setGhost(null) : undefined
                }
              >
                {char}
              </motion.span>
            ))}
          </motion.span>
        ) : null}
      </AnimatePresence>
      <AnimatePresence>
        {value ? (
          <motion.button
            type="button"
            onClick={clear}
            aria-label={clearLabel}
            className="absolute top-1/2 right-1 grid size-9 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-ink-soft hover:bg-muted hover:text-foreground focus-visible:outline-3 focus-visible:outline-ring focus-visible:outline-solid"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.12 } }}
          >
            <X className="size-4" aria-hidden="true" />
          </motion.button>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
