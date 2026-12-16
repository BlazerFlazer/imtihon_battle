import { Crown, Flame } from 'lucide-react';
import { AnimatedNumber } from '@/components/ui/animated-number';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import type { RankingEntry } from '@/lib/shared/ranking';
import { cn } from '@/lib/utils';

const medal = ['text-amber-500', 'text-slate-400', 'text-orange-700'] as const;

function RankCell({ rank }: { rank: number }) {
  if (rank <= 3) {
    return (
      <span className="grid w-9 shrink-0 place-items-center" aria-label={`${rank}-oʻrin`}>
        <Crown className={cn('size-6', medal[rank - 1])} fill="currentColor" aria-hidden="true" />
      </span>
    );
  }
  return (
    <span className="w-9 shrink-0 text-center text-base font-extrabold text-muted-foreground tabular-nums">
      {rank}
    </span>
  );
}

export function RankingRow({ entry, isMe }: { entry: RankingEntry; isMe: boolean }) {
  return (
    <li
      className={cn(
        'flex min-h-16 items-center gap-3 rounded-field px-3 py-2',
        isMe ? 'bg-primary-soft ring-2 ring-primary/40' : 'odd:bg-muted/40',
      )}
      aria-current={isMe ? 'true' : undefined}
    >
      <RankCell rank={entry.rank} />
      <Avatar name={entry.name} src={entry.photoUrl} size="md" pro={entry.isPro} />
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-2 font-bold">
          <span className="truncate">{entry.name}</span>
          {isMe ? (
            <span className="shrink-0 text-sm font-semibold text-primary-ink">(siz)</span>
          ) : null}
          {entry.isPro ? (
            <Badge variant="pro" className="shrink-0">
              PRO
            </Badge>
          ) : null}
        </p>
        <p className="flex items-center gap-3 text-sm text-muted-foreground">
          <span>{entry.level}-daraja</span>
          {entry.streak > 0 ? (
            <span
              className="flex items-center gap-0.5"
              aria-label={`${entry.streak} kunlik seriya`}
            >
              <Flame className="size-4 text-orange-500" aria-hidden="true" />
              {entry.streak}
            </span>
          ) : null}
        </p>
      </div>
      <p className="shrink-0 text-right">
        <span className="block text-lg leading-tight font-extrabold tabular-nums">
          <AnimatedNumber value={entry.xp} />
        </span>
        <span className="text-xs font-semibold text-muted-foreground">XP</span>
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
    <ol className="flex flex-col gap-1" aria-label={label}>
      {entries.map((entry) => (
        <RankingRow key={entry.userId} entry={entry} isMe={entry.userId === meId} />
      ))}
      {me ? (
        <>
          <li
            aria-hidden="true"
            className="py-1 text-center text-lg leading-none text-muted-foreground"
          >
            ⋯
          </li>
          <RankingRow entry={me} isMe />
        </>
      ) : null}
    </ol>
  );
}
