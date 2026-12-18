'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CaretDown, CaretUp } from '@/components/icons';
import { AnimatedNumber } from '@/components/ui/animated-number';
import { Avatar } from '@/components/ui/avatar';
import type { LeaderboardEntry } from '@/lib/shared/battle';
import { formatNumber } from '@/lib/shared/format';
import { cn } from '@/lib/utils';

// The top three get a filled square: lime for the leader, white for second and third.
const top = ['bg-lime text-forest', 'bg-white text-forest', 'bg-white text-forest'] as const;

/** Show the new scores in the old order first, then let the rows swap places. */
const REORDER_DELAY_MS = 900;

export function RankBadge({ rank, large }: { rank: number; large?: boolean }) {
  return (
    <span
      className={cn(
        'grid shrink-0 place-items-center rounded-xs data font-semibold',
        large ? 'size-11 text-xl' : 'size-8 text-sm',
        top[rank - 1] ?? 'text-ink-soft',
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
  const t = useTranslations('battle.board');
  const locale = useLocale();
  const [order, setOrder] = useState(() => entries.map((entry) => entry.userId));
  const [moves, setMoves] = useState<Map<string, number>>(() => new Map());
  const previousRanks = useRef(new Map(entries.map((entry) => [entry.userId, entry.rank])));

  // My own score waits for the "+N" flying in from my verdict before it rolls over.
  const mine = entries.find((entry) => entry.userId === meId);
  const [myShownScore, setMyShownScore] = useState(mine?.score ?? 0);
  const myScore = mine?.score ?? 0;
  const myWaits = showLast && !reduceMotion && mine?.lastCorrect === true;
  useEffect(() => {
    if (!myWaits) {
      setMyShownScore(myScore);
      return;
    }
    const timer = setTimeout(() => setMyShownScore(myScore), 850);
    return () => clearTimeout(timer);
  }, [myScore, myWaits]);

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
          'flex items-center gap-3 border-b border-border px-2',
          large ? 'min-h-18 gap-4 px-3' : 'min-h-14',
          isMe && 'bg-primary-soft',
        )}
      >
        <RankBadge rank={entry.rank} large={large} />
        <Avatar name={entry.name} src={entry.photoUrl} size={large ? 'md' : 'sm'} />
        <span className={cn('min-w-0 flex-1 truncate font-semibold', large && 'text-xl')}>
          {entry.name}
          {isMe ? <span className="ml-2 text-sm font-semibold text-lime">{t('you')}</span> : null}
        </span>
        {move !== 0 ? (
          <span
            className={cn(
              'inline-flex items-center data text-xs font-semibold',
              move > 0 ? 'text-lime' : 'text-error-ink',
              large && 'text-base',
            )}
            aria-label={move > 0 ? t('up', { count: move }) : t('down', { count: -move })}
          >
            {move > 0 ? <CaretUp className="size-4" /> : <CaretDown className="size-4" />}
            {Math.abs(move)}
          </span>
        ) : null}
        {showLast ? (
          <span
            className={cn(
              'w-14 text-right data text-sm',
              entry.lastCorrect ? 'text-lime' : 'text-ink-soft',
              large && 'w-20 text-2xl',
            )}
          >
            {entry.lastPoints === null
              ? '0'
              : entry.lastCorrect
                ? `+${formatNumber(entry.lastPoints, locale)}`
                : '0'}
          </span>
        ) : null}
        <span data-score-me={isMe ? '' : undefined}>
          <AnimatedNumber
            value={isMe ? myShownScore : entry.score}
            className={cn('min-w-16 text-right data font-semibold', large && 'min-w-24 text-2xl')}
          />
        </span>
      </motion.li>
    );
  };

  return (
    <ol className={cn('flex flex-col border-t border-border', className)} aria-label={t('label')}>
      {visible.map(renderRow)}
      {meHidden && me ? (
        <>
          <li
            aria-hidden="true"
            className="border-b border-border py-1 text-center text-sm leading-none text-ink-soft"
          >
            ⋯
          </li>
          {renderRow(me)}
        </>
      ) : null}
    </ol>
  );
}
