'use client';

import { motion, useAnimationControls, useReducedMotion } from 'framer-motion';
import { Check, X } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';
import { useHaptics } from '@/lib/haptics/context';
import type { ANSWER_LETTERS } from '@/lib/shared/constants';
import { cn } from '@/lib/utils';

/**
 * idle      — not chosen yet
 * selected  — chosen, waiting for the server verdict
 * correct   — the right answer (chosen, or revealed after a mistake)
 * wrong     — chosen and wrong
 * dimmed    — another option after the round is decided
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

const stateClasses: Record<AnswerState, string> = {
  idle: 'border-border-strong bg-card [--edge:var(--border-strong)] not-disabled:hover:border-primary/60 not-disabled:hover:bg-primary-soft/50',
  selected: 'border-primary bg-primary-soft [--edge:var(--primary)]',
  correct: 'border-success bg-success-soft [--edge:var(--success-edge)]',
  wrong: 'border-error bg-error-soft [--edge:var(--error-edge)]',
  dimmed: 'border-border bg-card opacity-60 [--edge:var(--border)]',
};

const badgeClasses: Record<AnswerState, string> = {
  idle: 'border-2 border-border-strong text-muted-foreground group-hover/answer:border-primary group-hover/answer:text-primary-ink',
  selected: 'bg-primary text-primary-foreground',
  correct: 'bg-success text-success-foreground',
  wrong: 'bg-error-strong text-error-foreground',
  dimmed: 'border-2 border-border text-muted-foreground',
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
  const previousState = useRef<AnswerState>(state);

  // Feedback fires once when the verdict arrives, not on re-renders.
  useEffect(() => {
    if (previousState.current === state) return;
    const wasPending = previousState.current === 'selected' || previousState.current === 'idle';
    previousState.current = state;
    if (!wasPending) return;

    if (state === 'wrong') {
      haptics.notify('error');
      if (!reduceMotion)
        void controls.start({ x: [0, -10, 9, -6, 4, 0], transition: { duration: 0.42 } });
    } else if (state === 'correct') {
      haptics.notify('success');
      if (!reduceMotion)
        void controls.start({ scale: [1, 1.035, 1], transition: { duration: 0.36 } });
    }
  }, [state, controls, haptics, reduceMotion]);

  const locked = disabled || state === 'correct' || state === 'wrong' || state === 'dimmed';

  return (
    <motion.button
      type="button"
      animate={controls}
      disabled={locked}
      aria-pressed={state === 'selected' || undefined}
      onClick={() => {
        haptics.impact('light');
        onSelect?.();
      }}
      className={cn(
        'group/answer relative flex min-h-16 w-full cursor-pointer items-center gap-4 rounded-card border-2 px-4 py-3 text-left',
        'shadow-[0_4px_0_0_var(--edge)] transition-[background-color,border-color,box-shadow,translate,opacity] duration-150 ease-out',
        'not-disabled:active:translate-y-1 not-disabled:active:shadow-[0_0_0_0_var(--edge)]',
        'outline-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
        'disabled:cursor-default',
        stateClasses[state],
        className,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'grid size-10 shrink-0 place-items-center rounded-full text-base font-extrabold transition-colors duration-150',
          badgeClasses[state],
        )}
      >
        {state === 'correct' ? (
          <Check className="size-5" strokeWidth={3} />
        ) : state === 'wrong' ? (
          <X className="size-5" strokeWidth={3} />
        ) : (
          letter
        )}
      </span>
      <span className="flex-1 text-base font-semibold text-foreground">
        <span className="sr-only">{letter}. </span>
        {children}
      </span>
      {state === 'correct' || state === 'wrong' ? (
        <span className="sr-only">{state === 'correct' ? 'Toʻgʻri javob' : 'Notoʻgʻri javob'}</span>
      ) : null}
    </motion.button>
  );
}
