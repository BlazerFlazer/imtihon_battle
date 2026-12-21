'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { useRef, useState, type KeyboardEvent } from 'react';
import { Star } from '@/components/icons';
import { useHaptics } from '@/lib/haptics/context';
import { cn } from '@/lib/utils';

const STARS = [1, 2, 3, 4, 5] as const;

/**
 * Five stars as a radio group. Pointing at a star fills the stars up to it as a wave, left to
 * right; the chosen one hops. Arrow keys move the choice. `readOnly` shows an average (the
 * admin panel) with the number beside it.
 */
export function RatingStars({
  value,
  onChange,
  label,
  starLabel = (stars) => String(stars),
  readOnly = false,
  size = 'md',
  className,
}: {
  value: number | null;
  onChange?: (value: number) => void;
  label: string;
  /** Accessible name of one star, e.g. "4 yulduz". */
  starLabel?: (stars: number) => string;
  readOnly?: boolean;
  size?: 'sm' | 'md';
  className?: string;
}) {
  const reduce = useReducedMotion();
  const haptics = useHaptics();
  const [hover, setHover] = useState<number | null>(null);
  const [hop, setHop] = useState(0);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const iconSize = size === 'sm' ? 'size-4' : 'size-7';

  if (readOnly) {
    const shown = value ?? 0;
    return (
      <span className={cn('inline-flex items-center gap-2', className)}>
        <span className="inline-flex" aria-hidden="true">
          {STARS.map((star) => {
            const fill = Math.max(0, Math.min(1, shown - (star - 1)));
            return (
              <span key={star} className={cn('relative', iconSize)}>
                <Star className={cn('absolute inset-0 text-border-strong', iconSize)} />
                <span
                  className="absolute inset-0 overflow-hidden"
                  style={{ width: `${fill * 100}%` }}
                >
                  <Star weight="fill" className={cn('text-forest dark:text-lime', iconSize)} />
                </span>
              </span>
            );
          })}
        </span>
        <span className="data text-sm">{value === null ? '–' : value.toFixed(1)}</span>
        <span className="sr-only">{label}</span>
      </span>
    );
  }

  const shown = hover ?? value ?? 0;
  const choose = (stars: number) => {
    haptics.selection();
    setHop((count) => count + 1);
    onChange?.(stars);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[event.key];
    if (by === undefined) return;
    event.preventDefault();
    const next = Math.min(5, Math.max(1, (value ?? 0) + by));
    choose(next);
    buttons.current[next - 1]?.focus();
  };

  return (
    <div
      role="radiogroup"
      aria-label={label}
      onKeyDown={onKeyDown}
      onPointerLeave={() => setHover(null)}
      className={cn('inline-flex', className)}
    >
      {STARS.map((star, index) => {
        const filled = star <= shown;
        const checked = value === star;
        return (
          <button
            key={star}
            ref={(node) => {
              buttons.current[index] = node;
            }}
            type="button"
            role="radio"
            aria-checked={checked}
            aria-label={starLabel(star)}
            tabIndex={checked || (value === null && star === 1) ? 0 : -1}
            onPointerEnter={() => setHover(star)}
            onClick={() => choose(star)}
            className="grid size-11 cursor-pointer place-items-center rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
          >
            <motion.span
              key={checked ? `hop-${hop}` : 'still'}
              className="grid place-items-center"
              initial={checked && hop > 0 && !reduce ? { scale: 1, y: 0 } : false}
              animate={
                checked && hop > 0 && !reduce
                  ? { scale: [1, 1.35, 0.92, 1], y: [0, -6, 0, 0] }
                  : { scale: 1, y: 0 }
              }
              transition={{ duration: 0.42, ease: 'easeOut' }}
            >
              <Star
                weight={filled ? 'fill' : 'bold'}
                className={cn(
                  iconSize,
                  'transition-colors duration-150',
                  filled ? 'text-forest dark:text-lime' : 'text-border-strong',
                )}
                // The wave: each star fills a little after the one before it.
                style={{ transitionDelay: hover !== null && filled ? `${index * 35}ms` : '0ms' }}
              />
            </motion.span>
          </button>
        );
      })}
    </div>
  );
}
