'use client';

import { motion, useReducedMotion } from 'framer-motion';
import dynamic from 'next/dynamic';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import type { StandRect } from '@/components/three/podium-scene';
import { useLive3D } from '@/components/three/use-live-3d';
import { Avatar } from '@/components/ui/avatar';
import { fireConfetti } from '@/lib/client/confetti';
import type { LeaderboardEntry } from '@/lib/shared/battle';
import { cn } from '@/lib/utils';

// three.js and the scene are their own chunk, fetched only when the 3D stands start.
const PodiumScene = dynamic(() => import('@/components/three/podium-scene'), { ssr: false });

// Second, first, third: the winner stands in the middle.
const columns = [
  { place: 2, height: 'h-24', large: 'h-40', delay: 0.35 },
  { place: 1, height: 'h-32', large: 'h-56', delay: 0.6 },
  { place: 3, height: 'h-16', large: 'h-28', delay: 0.1 },
] as const;

/** Paper stands in medal colours with a halftone print; the 3D stands use the same colours. */
const stand = {
  1: 'bg-[#f2c94c]',
  2: 'bg-[#cfd6e2]',
  3: 'bg-[#e0a272]',
} as const;

/** Stand boxes relative to the podium, from layout (offsets ignore the rise animation). */
function measure(nodes: (HTMLDivElement | null)[]): StandRect[] {
  return nodes.flatMap((node, index) => {
    const place = columns[index]?.place;
    if (!node || !place) return [];
    return [
      {
        place,
        x: node.offsetLeft,
        y: node.offsetTop,
        width: node.offsetWidth,
        height: node.offsetHeight,
      },
    ];
  });
}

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
  const box = useRef<HTMLDivElement>(null);
  const standNodes = useRef<(HTMLDivElement | null)[]>([]);
  const live = useLive3D(box);
  const [rects, setRects] = useState<StandRect[]>([]);

  useEffect(() => {
    if (!celebrate || reduceMotion || top.length === 0) return;
    // Out of the winner's stand, once it has risen.
    const winner = standNodes.current[columns.findIndex((column) => column.place === 1)];
    const timer = setTimeout(() => void fireConfetti(winner), 900);
    return () => clearTimeout(timer);
    // Once per mount: a finished battle does not change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Measured only once 3D is coming: the flat stands never need it.
  useEffect(() => {
    const element = box.current;
    if (!live.mount || !element) return;
    const update = () => setRects(measure(standNodes.current));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, [live.mount]);

  const show3D = live.mount && rects.length > 0;

  return (
    <div
      ref={box}
      className={cn(
        'relative mx-auto grid w-full max-w-md grid-cols-3 items-end gap-2',
        large && 'max-w-4xl gap-6',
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
              className={cn(
                'flex w-full min-w-0 flex-col items-center gap-1 text-center',
                // Clears the tops of the 3D stands, which lean back a little.
                show3D && 'pb-2',
              )}
            >
              <Avatar
                name={entry.name}
                src={entry.photoUrl}
                size={large ? 'xl' : column.place === 1 ? 'lg' : 'md'}
                pro={column.place === 1}
              />
              <span
                className={cn(
                  'w-full truncate font-bold',
                  large ? 'text-2xl' : 'text-sm',
                  entry.userId === meId && 'text-primary-ink',
                )}
              >
                {entry.name}
              </span>
              <span
                className={cn(
                  'font-hand leading-none text-ink-soft tabular-nums',
                  large ? 'text-2xl' : 'text-base',
                )}
              >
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
                'relative grid w-full place-items-center overflow-hidden rounded-t-[6px] border-2 border-b-0 border-edge font-display text-[#1c2340] shadow-[3px_0_0_var(--edge)] transition-opacity duration-500',
                large ? `${column.large} text-[4rem] leading-none` : `${column.height} text-3xl`,
                stand[column.place],
                show3D && live.ready && 'opacity-0',
              )}
            >
              <span className="bg-halftone absolute inset-0 text-[#1c2340]/15" />
              <span className="relative">{entry.rank}</span>
            </motion.div>
          </div>
        );
      })}
      {/* The floor line the stands stand on. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-0.5 bg-edge"
      />
      {show3D ? (
        <div
          className={cn(
            'pointer-events-none absolute inset-0 transition-opacity duration-500',
            live.ready ? 'opacity-100' : 'opacity-0',
          )}
        >
          <PodiumScene frameloop={live.frameloop} onReady={live.onReady} stands={rects} />
        </div>
      ) : null}
    </div>
  );
}
