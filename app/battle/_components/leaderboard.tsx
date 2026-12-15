'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatedNumber } from '@/components/ui/animated-number';
import { Avatar } from '@/components/ui/avatar';
import type { LeaderboardEntry } from '@/lib/shared/battle';
import { formatNumber } from '@/lib/shared/format';
import { cn } from '@/lib/utils';

const medal = [
  'bg-gradient-pro text-pro-foreground',
  'bg-[#c9ced8] text-[#2b2f3a]',
  'bg-[#e2a36b] text-[#3b2410]',
] as const;

/** Show the new scores in the old order first, then let the rows swap places. */
const REORDER_DELAY_MS = 900;

export function RankBadge({ rank, large }: { rank: number; large?: boolean }) {
  return (
    <span
      className={cn(
        'grid shrink-0 place-items-center rounded-full font-extrabold tabular-nums',
        large ? 'size-11 text-lg' : 'size-8 text-sm',
        medal[rank - 1] ?? 'bg-muted text-muted-foreground',
      )}
    >
      {rank}
    </span>
  );
}

interface LeaderboardProps {
  entries: LeaderboardEntry[];
  meId?: string;
  limit?: number;
  /** Bigger rows for the projector. */
  large?: boolean;
  /** Points from the last question next to each score. */
  showLast?: boolean;
  className?: string;
}

export function Leaderboard({
  entries,
  meId,
  limit = 10,
  large = false,
  showLast = false,
  className,
}: LeaderboardProps) {
  const reduceMotion = useReducedMotion();
  const [order, setOrder] = useState(() => entries.map((entry) => entry.userId));
  const [moves, setMoves] = useState<Map<string, number>>(() => new Map());
  const previousRanks = useRef(new Map(entries.map((entry) => [entry.userId, entry.rank])));

  useEffect(() => {
    const nextOrder = entries.map((entry) => entry.userId);
    const before = previousRanks.current;
    previousRanks.current = new Map(entries.map((entry) => [entry.userId, entry.rank]));
    setMoves(
      new Map(
        entries.flatMap((entry) => {
          const old = before.get(entry.userId);
          return old !== undefined && old !== entry.rank ? [[entry.userId, old - entry.rank]] : [];
        }),
      ),
    );
    if (reduceMotion) {
      setOrder(nextOrder);
      return;
    }
    setOrder((current) => {
      const kept = current.filter((id) => nextOrder.includes(id));
      return [...kept, ...nextOrder.filter((id) => !kept.includes(id))];
    });
    const timer = setTimeout(() => setOrder(nextOrder), REORDER_DELAY_MS);
    return () => clearTimeout(timer);
  }, [entries, reduceMotion]);

  const byId = useMemo(() => new Map(entries.map((entry) => [entry.userId, entry])), [entries]);
  const rows = order.flatMap((id) => byId.get(id) ?? []);
  const visible = rows.slice(0, limit);
  const me = meId ? rows.find((entry) => entry.userId === meId) : undefined;
  const meHidden = me !== undefined && !visible.includes(me);

  const renderRow = (entry: LeaderboardEntry) => {
    const move = moves.get(entry.userId) ?? 0;
    const isMe = entry.userId === meId;
    return (
      <motion.li
        key={entry.userId}
        layout={reduceMotion ? false : 'position'}
        transition={{ type: 'spring', stiffness: 380, damping: 34 }}
        className={cn(
          'flex items-center gap-3 rounded-field border px-3',
          large ? 'min-h-16 gap-4 px-4' : 'min-h-14',
          isMe ? 'border-primary/50 bg-primary-soft' : 'border-border bg-card',
        )}
      >
        <RankBadge rank={entry.rank} large={large} />
        <Avatar name={entry.name} src={entry.photoUrl} size={large ? 'md' : 'sm'} />
        <span className={cn('min-w-0 flex-1 truncate font-bold', large && 'text-xl')}>
          {entry.name}
          {isMe ? (
            <span className="ml-1.5 text-sm font-semibold text-primary-ink">(siz)</span>
          ) : null}
        </span>
        {move !== 0 ? (
          <span
            className={cn(
              'inline-flex items-center text-xs font-bold tabular-nums',
              move > 0 ? 'text-success-ink' : 'text-error-ink',
              large && 'text-base',
            )}
            aria-label={move > 0 ? `${move} pogʻona yuqoriladi` : `${-move} pogʻona tushdi`}
          >
            {move > 0 ? (
              <ChevronUp className="size-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="size-4" aria-hidden="true" />
            )}
            {Math.abs(move)}
          </span>
        ) : null}
        {showLast ? (
          <span
            className={cn(
              'w-14 text-right text-sm font-bold tabular-nums',
              entry.lastCorrect ? 'text-success-ink' : 'text-muted-foreground',
              large && 'w-20 text-lg',
            )}
          >
            {entry.lastPoints === null
              ? '—'
              : entry.lastCorrect
                ? `+${formatNumber(entry.lastPoints)}`
                : '0'}
          </span>
        ) : null}
        <AnimatedNumber
          value={entry.score}
          className={cn('w-16 text-right font-extrabold tabular-nums', large && 'w-24 text-2xl')}
        />
      </motion.li>
    );
  };

  return (
    <ol className={cn('flex flex-col gap-2', className)} aria-label="Reyting jadvali">
      {visible.map(renderRow)}
      {meHidden && me ? (
        <>
          <li
            aria-hidden="true"
            className="text-center text-sm leading-none font-bold text-muted-foreground"
          >
            ⋯
          </li>
          {renderRow(me)}
        </>
      ) : null}
    </ol>
  );
}
