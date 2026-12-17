'use client';

import { useTranslations } from 'next-intl';
import { motion, useAnimationControls, useReducedMotion } from 'framer-motion';
import { useEffect, useRef, type ReactNode } from 'react';
import { InkCheck, InkCircle, InkStrike } from '@/components/ink/marks';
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

/*
 * Options look like lines on an exam answer sheet: a printed bubble with the letter, the answer,
 * and a ruled line underneath. The chosen bubble gets a hand-drawn pen loop; the verdict arrives
 * as a green tick or a red strike-through (with a small shake).
 */
const rowClasses: Record<AnswerState, string> = {
  idle: 'border-b-ink/25 not-disabled:hover:bg-paper-2/80',
  selected: 'border-b-ring bg-primary-soft/70',
  correct: 'border-b-ok bg-success-soft',
  wrong: 'border-b-check bg-error-soft',
  dimmed: 'border-b-ink/15 opacity-55',
};

const bubbleClasses: Record<AnswerState, string> = {
  idle: 'border-ink/70 text-ink group-hover/answer:border-ring group-hover/answer:text-primary-ink',
  selected: 'border-ring text-primary-ink',
  correct: 'border-success-ink text-success-ink',
  wrong: 'border-error-ink text-error-ink',
  dimmed: 'border-ink/40 text-ink-soft',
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
        'group/answer relative flex min-h-16 w-full cursor-pointer items-center gap-4 rounded-t-field border-b-2 border-dashed px-3 py-3 text-left',
        'transition-[background-color,border-color,opacity] duration-150 ease-out',
        'not-disabled:active:bg-paper-2',
        'outline-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
        'disabled:cursor-default',
        rowClasses[state],
        className,
      )}
    >
      <span aria-hidden="true" className="relative grid size-11 shrink-0 place-items-center">
        <span
          className={cn(
            'grid size-9 place-items-center rounded-full border-[1.5px] font-display text-sm font-bold transition-colors duration-150',
            bubbleClasses[state],
          )}
        >
          {letter}
        </span>
        {state === 'selected' || state === 'correct' || state === 'wrong' ? (
          <InkCircle
            key={state}
            className={cn(
              'absolute -inset-1.5 size-14',
              state === 'selected' && 'text-primary-ink',
              state === 'correct' && 'text-ok',
              state === 'wrong' && 'text-check',
            )}
          />
        ) : null}
      </span>
      <span className="flex-1 text-base font-semibold text-foreground">
        <span className="sr-only">{letter}. </span>
        {/* The strike covers only the answer text, not the empty rest of the row. */}
        <span className="relative">
          {children}
          {state === 'wrong' ? (
            <InkStrike className="absolute -inset-x-1.5 top-1/2 h-2.5 -translate-y-1/2 text-check" />
          ) : null}
        </span>
      </span>
      {state === 'correct' ? <InkCheck className="size-9 shrink-0 text-ok" /> : null}
      {state === 'correct' || state === 'wrong' ? (
        <span className="sr-only">
          {state === 'correct' ? t('correctAnswer') : t('wrongAnswer')}
        </span>
      ) : null}
    </motion.button>
  );
}
