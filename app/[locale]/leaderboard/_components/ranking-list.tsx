import { Flame } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { AnimatedNumber } from '@/components/ui/animated-number';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import type { RankingEntry } from '@/lib/shared/ranking';
import { cn } from '@/lib/utils';

/** Gold, silver and bronze stamps: a halftone disc in the medal colour under ink. */
const medal = [
  'bg-[#f2c94c] text-[#1c2340]',
  'bg-[#cfd6e2] text-[#1c2340]',
  'bg-[#e0a272] text-[#1c2340]',
] as const;

/** The place, in the margin: a stamped medal for the top three, a pen number for the rest. */
function RankCell({ rank }: { rank: number }) {
  const t = useTranslations('common');
  if (rank <= 3) {
    return (
      <span
        className={cn(
          'relative grid size-9 shrink-0 -rotate-6 place-items-center rounded-full border-2 border-edge shadow-[1.5px_1.5px_0_var(--edge)]',
          medal[rank - 1],
        )}
        aria-label={t('place', { rank })}
      >
        <span
          aria-hidden="true"
          className="bg-halftone absolute inset-0.5 rounded-full text-[#1c2340]/20"
        />
        <span aria-hidden="true" className="relative font-display text-sm">
          {rank}
        </span>
      </span>
    );
  }
  return (
    <span className="flex w-9 shrink-0 justify-end font-hand text-xl leading-none whitespace-nowrap text-error-ink tabular-nums">
      {rank}.
    </span>
  );
}

export function RankingRow({ entry, isMe }: { entry: RankingEntry; isMe: boolean }) {
  const t = useTranslations('common');
  return (
    <li
      className={cn(
        // Rows of one ruled sheet; your own row is run over with the highlighter.
        'flex min-h-16 items-center gap-4 border-b border-dashed border-border py-2 pr-3 pl-1 last:border-b-0',
        isMe && 'bg-marker/45 dark:bg-marker/15',
      )}
      aria-current={isMe ? 'true' : undefined}
    >
      <RankCell rank={entry.rank} />
      <Avatar name={entry.name} src={entry.photoUrl} size="md" pro={entry.isPro} />
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2 font-bold">
          <span className="truncate">{entry.name}</span>
          {isMe ? (
            <span className="shrink-0 font-hand text-lg leading-none text-primary-ink">
              {t('you')}
            </span>
          ) : null}
          {entry.isPro ? (
            <Badge variant="pro" className="shrink-0">
              PRO
            </Badge>
          ) : null}
        </p>
        <p className="flex items-center gap-3 text-sm text-ink-soft">
          <span>{t('levelN', { level: entry.level })}</span>
          {entry.streak > 0 ? (
            <span
              className="flex items-center gap-0.5"
              aria-label={t('streakDays', { count: entry.streak })}
            >
              <Flame className="size-4 text-warning-ink" aria-hidden="true" />
              {entry.streak}
            </span>
          ) : null}
        </p>
      </div>
      <p className="shrink-0 text-right">
        <span className="block font-display text-lg leading-tight text-primary-ink tabular-nums">
          <AnimatedNumber value={entry.xp} />
        </span>
        <span className="text-xs font-semibold text-ink-soft">XP</span>
      </p>
    </li>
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
    <ol
      className="bg-margin shadow-md flex flex-col overflow-hidden rounded-card border border-border bg-card"
      aria-label={label}
    >
      {entries.map((entry) => (
        <RankingRow key={entry.userId} entry={entry} isMe={entry.userId === meId} />
      ))}
      {me ? (
        <>
          <li
            aria-hidden="true"
            className="border-b border-dashed border-border py-1 text-center text-lg leading-none text-ink-soft"
          >
            ⋯
          </li>
          <RankingRow entry={me} isMe />
        </>
      ) : null}
    </ol>
  );
}
