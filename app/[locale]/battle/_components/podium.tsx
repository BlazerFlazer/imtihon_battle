'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { useEffect, useRef } from 'react';
import { Avatar } from '@/components/ui/avatar';
import { fireConfetti } from '@/lib/client/confetti';
import type { LeaderboardEntry } from '@/lib/shared/battle';
import { cn } from '@/lib/utils';

// Second, first, third: the winner stands in the middle.
const columns = [
  { place: 2, height: 'h-24', large: 'h-40', delay: 0.35 },
  { place: 1, height: 'h-36', large: 'h-56', delay: 0.6 },
  { place: 3, height: 'h-16', large: 'h-28', delay: 0.1 },
] as const;

/** Flat stands: lime for the winner, white for second, an outline for third. */
const stand = {
  1: 'bg-lime text-forest',
  2: 'bg-white text-forest',
  3: 'border-2 border-b-0 border-white text-white',
} as const;

export function Podium({
  entries,
  meId,
  large = false,
  celebrate = true,
}: {
  entries: LeaderboardEntry[];
  meId?: string;
  large?: boolean;
  celebrate?: boolean;
}) {
  const reduceMotion = useReducedMotion();
  const tc = useTranslations('common');
  const top = entries.slice(0, 3);
  const standNodes = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (!celebrate || reduceMotion || top.length === 0) return;
    // Out of the winner's stand, once it has risen.
    const winner = standNodes.current[columns.findIndex((column) => column.place === 1)];
    const timer = setTimeout(() => void fireConfetti(winner), 900);
    return () => clearTimeout(timer);
    // Once per mount: a finished battle does not change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      className={cn(
        'relative grid w-full max-w-md grid-cols-3 items-end gap-2 border-b-2 border-white',
        large && 'mx-auto max-w-4xl gap-6',
      )}
    >
      {columns.map((column, index) => {
        const entry = top[column.place - 1];
        if (!entry) return <div key={column.place} />;
        return (
          <div key={column.place} className="flex min-w-0 flex-col items-center gap-2">
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: column.delay + 0.35, duration: 0.35 }}
              className="flex w-full min-w-0 flex-col items-center gap-1 text-center"
            >
              <Avatar
                name={entry.name}
                src={entry.photoUrl}
                size={large ? 'xl' : column.place === 1 ? 'lg' : 'md'}
              />
              <span
                className={cn(
                  'w-full truncate font-semibold',
                  large ? 'text-2xl' : 'text-sm',
                  entry.userId === meId && 'text-lime',
                )}
              >
                {entry.name}
              </span>
              <span className={cn('data text-ink-soft', large ? 'text-2xl' : 'text-sm')}>
                {tc('points', { count: entry.score })}
              </span>
            </motion.div>
            <motion.div
              ref={(node) => {
                standNodes.current[index] = node;
              }}
              initial={reduceMotion ? false : { scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ delay: column.delay, type: 'spring', stiffness: 160, damping: 20 }}
              style={{ originY: 1 }}
              aria-hidden="true"
              className={cn(
                'grid w-full place-items-center rounded-t-xs title',
                large ? `${column.large} text-[5rem]` : `${column.height} text-4xl`,
                stand[column.place],
              )}
            >
              {entry.rank}
            </motion.div>
          </div>
        );
      })}
    </div>
  );
}
