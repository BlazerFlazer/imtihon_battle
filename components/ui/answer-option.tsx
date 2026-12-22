'use client';

import { useTranslations } from 'next-intl';
import { motion, useAnimationControls, useReducedMotion } from 'framer-motion';
import { useMagnetic } from '@/components/motion/use-magnetic';
import { useEffect, useRef, type ReactNode } from 'react';
import { Check, X } from '@/components/icons';
import { useHaptics } from '@/lib/haptics/context';
import type { ANSWER_LETTERS } from '@/lib/shared/constants';
import { cn } from '@/lib/utils';

/**
 * idle      not chosen yet
 * selected  chosen, waiting for the server verdict
 * correct   the right answer (chosen, or revealed after a mistake)
 * wrong     chosen and wrong
 * dimmed    another option after the round is decided
 */
export type AnswerState = 'idle' | 'selected' | 'correct' | 'wrong' | 'dimmed';

interface AnswerOptionProps {
  letter: (typeof ANSWER_LETTERS)[number];
  state?: AnswerState;
  disabled?: boolean;
  onSelect?: () => void;
  children: ReactNode;
  className?: string;
}

/*
 * A full-width row: the letter in a square, then the answer. The choice shows at once (before
 * the server answers); the verdict then fills the row: deep green on white or lime on dark
 * for the right answer, fuchsia for a wrong one. Keys 1–4 / A–D pick (see the test runner).
 */
const rowClasses: Record<AnswerState, string> = {
  idle: 'border-input bg-background not-disabled:hover:border-border-strong',
  selected: 'border-border-strong bg-foreground text-background',
  correct: 'border-success bg-success text-success-foreground',
  wrong: 'border-error bg-error-soft text-foreground',
  dimmed: 'border-border bg-background opacity-40',
};

const letterClasses: Record<AnswerState, string> = {
  idle: 'bg-surface-2 text-foreground',
  selected: 'bg-background text-foreground',
  correct: 'bg-success-foreground text-success',
  wrong: 'bg-error text-error-foreground',
  dimmed: 'bg-surface-2 text-ink-soft',
};

export function AnswerOption({
  letter,
  state = 'idle',
  disabled,
  onSelect,
  children,
  className,
}: AnswerOptionProps) {
  const controls = useAnimationControls();
  const reduceMotion = useReducedMotion();
  const haptics = useHaptics();
  const t = useTranslations('common');
  const previousState = useRef<AnswerState>(state);
  const magnet = useMagnetic<HTMLButtonElement>();

  // Feedback fires once when the verdict arrives, not on re-renders.
  useEffect(() => {
    if (previousState.current === state) return;
    const wasPending = previousState.current === 'selected' || previousState.current === 'idle';
    previousState.current = state;
    if (!wasPending) return;

    if (state === 'wrong') {
      haptics.notify('error');
      if (!reduceMotion)
        void controls.start({ x: [0, -10, 8, -5, 3, 0], transition: { duration: 0.36 } });
    } else if (state === 'correct') {
      haptics.notify('success');
      if (!reduceMotion)
        void controls.start({ scale: [1, 1.02, 1], transition: { duration: 0.24 } });
    }
  }, [state, controls, haptics, reduceMotion]);

  const locked = disabled || state === 'correct' || state === 'wrong' || state === 'dimmed';

  return (
    <motion.button
      ref={magnet}
      type="button"
      animate={controls}
      disabled={locked}
      aria-pressed={state === 'selected' || undefined}
      onClick={() => {
        haptics.impact('light');
        onSelect?.();
      }}
      className={cn(
        'group/answer relative flex min-h-16 w-full cursor-pointer items-center gap-4 rounded-button border-2 px-4 py-2 text-left',
        'transition-[background-color,border-color,color,opacity] duration-100 ease-out',
        'not-disabled:active:scale-[0.99]',
        'outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
        'disabled:cursor-default',
        rowClasses[state],
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'grid size-10 shrink-0 place-items-center rounded-xs data text-base font-semibold transition-colors duration-100',
          letterClasses[state],
        )}
      >
        {letter}
      </span>
      <span
        className={cn(
          'flex-1 text-base font-semibold',
          state === 'wrong' && 'line-through decoration-error decoration-2',
        )}
      >
        <span className="sr-only">{letter}. </span>
        {children}
      </span>
      {state === 'correct' ? <Check className="size-6 shrink-0" /> : null}
      {state === 'wrong' ? <X className="size-6 shrink-0 text-error-ink" /> : null}
      {state === 'correct' || state === 'wrong' ? (
        <span className="sr-only">
          {state === 'correct' ? t('correctAnswer') : t('wrongAnswer')}
        </span>
      ) : null}
    </motion.button>
  );
}
