'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Fire } from '@/components/icons';
import { AnimatedNumber } from '@/components/ui/animated-number';
import { Avatar } from '@/components/ui/avatar';
import { TitleText } from '@/components/title-text';
import { Badge } from '@/components/ui/badge';
import type { RankingEntry } from '@/lib/shared/ranking';
import { useApiFetch } from '@/lib/client/api-context';
import { spring } from '@/lib/motion';
import { cn } from '@/lib/utils';

/** Loaded once per player per visit, and only when a row is hovered. */
const weeks = new Map<string, Promise<number[]>>();

/** Correct answers per day this week, Monday first, as a thin line. */
function Sparkline({ days, label }: { days: number[]; label: string }) {
  const max = Math.max(1, ...days);
  const points = days
    .map((value, index) => `${(index / 6) * 56 + 2},${22 - (value / max) * 20}`)
    .join(' ');
  return (
    <svg viewBox="0 0 60 24" className="h-6 w-15" role="img" aria-label={label}>
      <polyline
        points={points}
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** The place: a filled square for the top three (lime for the leader), a plain number after. */
function RankCell({ rank }: { rank: number }) {
  const t = useTranslations('common');
  return (
    <span
      className={cn(
        'grid size-9 shrink-0 place-items-center rounded-xs data text-sm font-semibold',
        rank === 1 && 'border-2 border-foreground bg-lime text-forest',
        (rank === 2 || rank === 3) && 'bg-foreground text-background',
        rank > 3 && 'text-ink-soft',
      )}
      aria-label={t('place', { rank })}
    >
      {rank}
    </span>
  );
}

export function RankingRow({ entry, isMe }: { entry: RankingEntry; isMe: boolean }) {
  const t = useTranslations('common');
  const api = useApiFetch();
  const reduceMotion = useReducedMotion();
  const [days, setDays] = useState<number[] | null>(null);
  const [hover, setHover] = useState(false);

  const show = () => {
    setHover(true);
    if (days) return;
    let request = weeks.get(entry.userId);
    if (!request) {
      request = api<{ days: number[] }>(`/api/leaderboard/week?user=${entry.userId}`).then(
        (data) => data.days,
      );
      // A failed request may be tried again on the next hover.
      request.catch(() => weeks.delete(entry.userId));
      weeks.set(entry.userId, request);
    }
    request.then(setDays, () => undefined);
  };

  return (
    <motion.li
      // Rows slide to their new places when the period changes, instead of being redrawn.
      layout={reduceMotion ? false : 'position'}
      transition={spring.smooth}
      onPointerEnter={(event) => {
        if (event.pointerType === 'mouse') show();
      }}
      onPointerLeave={() => setHover(false)}
      className={cn(
        'flex min-h-16 items-center gap-4 border-b border-border py-2 pr-2',
        isMe && 'bg-surface-2 pl-2',
      )}
      aria-current={isMe ? 'true' : undefined}
    >
      <RankCell rank={entry.rank} />
      <Avatar
        name={entry.name}
        src={entry.photoUrl}
        size="md"
        pro={entry.isPro}
        frame={entry.frame}
      />
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2 font-semibold">
          <span className="truncate">{entry.name}</span>
          {isMe ? <span className="shrink-0 text-sm text-ink-soft">{t('you')}</span> : null}
          {entry.isPro ? (
            <Badge variant="pro" className="shrink-0">
              PRO
            </Badge>
          ) : null}
        </p>
        <p className="flex items-center gap-4 text-sm text-ink-soft">
          {entry.title ? (
            <TitleText
              code={entry.title.code}
              subject={entry.title.subject}
              className="min-w-0 truncate font-semibold text-foreground"
            />
          ) : null}
          <span className="shrink-0">{t('levelN', { level: entry.level })}</span>
          {entry.streak > 0 ? (
            <span
              className="flex items-center gap-1"
              aria-label={t('streakDays', { count: entry.streak })}
            >
              <Fire className="size-4" />
              <span className="data">{entry.streak}</span>
            </span>
          ) : null}
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        {hover && days ? (
          <span className="hidden text-foreground sm:block">
            <Sparkline
              days={days}
              label={t('weekChart', { count: days.reduce((a, b) => a + b, 0) })}
            />
          </span>
        ) : null}
        <p className="text-right">
          <span className="block data text-lg leading-tight font-semibold">
            <AnimatedNumber value={entry.xp} />
          </span>
          <span className="text-xs text-ink-soft">XP</span>
        </p>
      </div>
    </motion.li>
  );
}

export function RankingList({
  entries,
  me,
  meId,
  label,
}: {
  entries: RankingEntry[];
  me: RankingEntry | null;
  meId: string;
  label: string;
}) {
  return (
    <ol className="flex flex-col border-t-2 border-border-strong" aria-label={label}>
      {entries.map((entry) => (
        <RankingRow key={entry.userId} entry={entry} isMe={entry.userId === meId} />
      ))}
      {me ? (
        <>
          <li
            aria-hidden="true"
            className="border-b border-border py-1 text-lg leading-none text-ink-soft"
          >
            ⋯
          </li>
          <RankingRow entry={me} isMe />
        </>
      ) : null}
    </ol>
  );
}
