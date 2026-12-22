import { useTranslations } from 'next-intl';
import { Fire } from '@/components/icons';
import { AnimatedNumber } from '@/components/ui/animated-number';
import { Avatar } from '@/components/ui/avatar';
import { TitleText } from '@/components/title-text';
import { Badge } from '@/components/ui/badge';
import type { RankingEntry } from '@/lib/shared/ranking';
import { cn } from '@/lib/utils';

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
  return (
    <li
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
      <p className="shrink-0 text-right">
        <span className="block data text-lg leading-tight font-semibold">
          <AnimatedNumber value={entry.xp} />
        </span>
        <span className="text-xs text-ink-soft">XP</span>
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
