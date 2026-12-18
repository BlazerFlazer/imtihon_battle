'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatedNumber } from '@/components/ui/animated-number';
import { Avatar } from '@/components/ui/avatar';
import type { LeaderboardEntry } from '@/lib/shared/battle';
import { formatNumber } from '@/lib/shared/format';
import { cn } from '@/lib/utils';

// Medal stamps: the same gold, silver and bronze as the weekly ranking and the podium.
const medal = ['bg-[#f2c94c]', 'bg-[#cfd6e2]', 'bg-[#e0a272]'] as const;

/** Show the new scores in the old order first, then let the rows swap places. */
const REORDER_DELAY_MS = 900;

export function RankBadge({ rank, large }: { rank: number; large?: boolean }) {
  return (
    <span
      className={cn(
        'relative grid shrink-0 place-items-center overflow-hidden font-display tabular-nums',
        large ? 'size-11 text-lg' : 'size-8 text-sm',
        medal[rank - 1]
          ? cn('rounded-full border-2 border-edge text-[#1c2340]', medal[rank - 1])
          : 'font-hand text-[1.35em] text-primary-ink',
      )}
    >
      {medal[rank - 1] ? (
        <span aria-hidden="true" className="bg-halftone absolute inset-0 text-[#1c2340]/15" />
      ) : null}
      <span className="relative">{rank}</span>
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
          'flex items-center gap-3 rounded-field border-2 px-3',
          large ? 'min-h-16 gap-4 px-4' : 'min-h-14',
          isMe ? 'border-edge bg-marker/45 dark:bg-marker/15' : 'border-border bg-card',
        )}
      >
        <RankBadge rank={entry.rank} large={large} />
        <Avatar name={entry.name} src={entry.photoUrl} size={large ? 'md' : 'sm'} />
        <span className={cn('min-w-0 flex-1 truncate font-semibold', large && 'text-xl')}>
          {entry.name}
          {isMe ? (
            <span className="ml-1.5 text-sm font-semibold text-primary-ink">{t('you')}</span>
          ) : null}
        </span>
        {move !== 0 ? (
          <span
            className={cn(
              'inline-flex items-center text-xs font-bold tabular-nums',
              move > 0 ? 'text-success-ink' : 'text-error-ink',
              large && 'text-base',
            )}
            aria-label={move > 0 ? t('up', { count: move }) : t('down', { count: -move })}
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
              'w-14 text-right font-hand text-lg leading-none tabular-nums',
              entry.lastCorrect ? 'text-success-ink' : 'text-ink-soft',
              large && 'w-20 text-2xl',
            )}
          >
            {entry.lastPoints === null
              ? '—'
              : entry.lastCorrect
                ? `+${formatNumber(entry.lastPoints, locale)}`
                : '0'}
          </span>
        ) : null}
        <span data-score-me={isMe ? '' : undefined}>
          <AnimatedNumber
            value={isMe ? myShownScore : entry.score}
            className={cn('w-16 text-right font-display tabular-nums', large && 'w-24 text-2xl')}
          />
        </span>
      </motion.li>
    );
  };

  return (
    <ol className={cn('flex flex-col gap-2', className)} aria-label={t('label')}>
      {visible.map(renderRow)}
      {meHidden && me ? (
        <>
          <li
            aria-hidden="true"
            className="text-center text-sm leading-none font-bold text-ink-soft"
          >
            ⋯
          </li>
          {renderRow(me)}
        </>
      ) : null}
    </ol>
  );
}
