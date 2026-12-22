'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { useMemo } from 'react';
import { ease } from '@/lib/motion';

/** 5×7 scoreboard glyphs, one string per row, "#" = lit. */
const GLYPHS: Record<string, string[]> = {
  '0': ['.###.', '#...#', '#..##', '#.#.#', '##..#', '#...#', '.###.'],
  '1': ['..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '.###.'],
  '2': ['.###.', '#...#', '....#', '...#.', '..#..', '.#...', '#####'],
  '3': ['####.', '....#', '....#', '.###.', '....#', '....#', '####.'],
  '4': ['...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.'],
  '5': ['#####', '#....', '####.', '....#', '....#', '#...#', '.###.'],
  '6': ['..##.', '.#...', '#....', '####.', '#...#', '#...#', '.###.'],
  '7': ['#####', '....#', '...#.', '..#..', '.#...', '.#...', '.#...'],
  '8': ['.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.'],
  '9': ['.###.', '#...#', '#...#', '.####', '....#', '...#.', '.##..'],
};

/** A pseudo-random but stable scatter, so the squares fly in from the same places each render. */
function scatter(index: number) {
  const a = Math.sin(index * 12.9898) * 43758.5453;
  const b = Math.sin(index * 78.233) * 12543.137;
  return { x: (a - Math.floor(a) - 0.5) * 520, y: (b - Math.floor(b) - 0.5) * 420 };
}

/**
 * A number on a stadium scoreboard: every lit square flies in from somewhere on the screen and
 * locks into place, the dark squares of the board stay still. Reduced motion: it fades in.
 */
export function DotDigits({
  value,
  label,
  dot,
}: {
  value: number;
  label: string;
  /** Square size (CSS length); by default it scales with the screen for one or two digits. */
  dot?: string;
}) {
  const reduceMotion = useReducedMotion();
  const digits = String(value).split('');
  const cells = useMemo(() => {
    let lit = 0;
    return String(value)
      .split('')
      .map((digit) =>
        (GLYPHS[digit] ?? GLYPHS['0']!).flatMap((row) =>
          row.split('').map((cell) => (cell === '#' ? lit++ : -1)),
        ),
      );
  }, [value]);

  return (
    <div
      role="img"
      aria-label={label}
      className="flex gap-[calc(var(--dot)*1.4)] [--dot:clamp(0.75rem,3.2vw,1.75rem)]"
      style={
        dot
          ? { ['--dot' as string]: dot }
          : digits.length > 2
            ? { ['--dot' as string]: 'clamp(0.6rem,2.4vw,1.4rem)' }
            : undefined
      }
    >
      {cells.map((glyph, digitIndex) => (
        <div
          key={digitIndex}
          aria-hidden="true"
          className="grid grid-cols-5 gap-[calc(var(--dot)*0.22)]"
        >
          {glyph.map((order, cellIndex) =>
            order < 0 ? (
              <span key={cellIndex} className="size-(--dot) rounded-[2px] bg-white/8" />
            ) : (
              <motion.span
                key={cellIndex}
                className="size-(--dot) rounded-[2px] bg-lime"
                initial={
                  reduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, ...scatter(order), rotate: (order % 5) * 40 - 80, scale: 0.4 }
                }
                animate={{ opacity: 1, x: 0, y: 0, rotate: 0, scale: 1 }}
                transition={
                  reduceMotion
                    ? { duration: 0.3, delay: 0.1 }
                    : { duration: 0.6, delay: 0.15 + order * 0.018, ease: ease.out }
                }
              />
            ),
          )}
        </div>
      ))}
    </div>
  );
}
