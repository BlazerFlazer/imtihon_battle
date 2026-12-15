'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { useEffect } from 'react';
import { Avatar } from '@/components/ui/avatar';
import type { LeaderboardEntry } from '@/lib/shared/battle';
import { formatNumber } from '@/lib/shared/format';
import { cn } from '@/lib/utils';

const CONFETTI_COLORS = ['#6d5ef5', '#f7b733', '#fc4a1a', '#16c784', '#ffffff'];

async function fireConfetti() {
  const { default: confetti } = await import('canvas-confetti');
  const shoot = (x: number, angle: number) =>
    confetti({
      particleCount: 90,
      spread: 70,
      startVelocity: 55,
      angle,
      origin: { x, y: 0.75 },
      colors: CONFETTI_COLORS,
      disableForReducedMotion: true,
    });
  void shoot(0.1, 60);
  void shoot(0.9, 120);
  setTimeout(
    () =>
      void confetti({
        particleCount: 120,
        spread: 110,
        origin: { y: 0.45 },
        colors: CONFETTI_COLORS,
        disableForReducedMotion: true,
      }),
    450,
  );
}

// Second, first, third: the winner stands in the middle.
const columns = [
  { place: 2, height: 'h-24', large: 'h-40', delay: 0.35 },
  { place: 1, height: 'h-32', large: 'h-56', delay: 0.6 },
  { place: 3, height: 'h-16', large: 'h-28', delay: 0.1 },
] as const;

const stand = {
  1: 'bg-gradient-pro text-pro-foreground',
  2: 'bg-[#c9ced8] text-[#2b2f3a]',
  3: 'bg-[#e2a36b] text-[#3b2410]',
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
  const top = entries.slice(0, 3);

  useEffect(() => {
    if (!celebrate || reduceMotion || top.length === 0) return;
    const timer = setTimeout(() => void fireConfetti(), 900);
    return () => clearTimeout(timer);
    // Once per mount: a finished battle does not change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      className={cn(
        'mx-auto grid w-full max-w-md grid-cols-3 items-end gap-2',
        large && 'max-w-4xl gap-6',
      )}
    >
      {columns.map((column) => {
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
                pro={column.place === 1}
              />
              <span
                className={cn(
                  'w-full truncate font-extrabold',
                  large ? 'text-2xl' : 'text-sm',
                  entry.userId === meId && 'text-primary-ink',
                )}
              >
                {entry.name}
              </span>
              <span
                className={cn(
                  'font-bold text-muted-foreground tabular-nums',
                  large ? 'text-xl' : 'text-xs',
                )}
              >
                {formatNumber(entry.score)} ball
              </span>
            </motion.div>
            <motion.div
              initial={reduceMotion ? false : { scaleY: 0 }}
              animate={{ scaleY: 1 }}
              transition={{ delay: column.delay, type: 'spring', stiffness: 160, damping: 20 }}
              style={{ originY: 1 }}
              className={cn(
                'grid w-full place-items-center rounded-t-card font-extrabold',
                large ? `${column.large} text-[4rem] leading-none` : `${column.height} text-3xl`,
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
