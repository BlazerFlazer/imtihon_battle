'use client';

import { BookOpen, Swords, Target } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ApiRequestError } from '@/lib/client/api';
import { useApiFetch } from '@/lib/client/api-context';
import { formatDay } from '@/lib/shared/format';
import { localize } from '@/lib/shared/localized';
import type {
  BattleHistoryItem,
  HistoryPage,
  HistoryType,
  TestHistoryItem,
} from '@/lib/shared/profile';
import { cn } from '@/lib/utils';

function useHistory<T>(type: HistoryType, initial: HistoryPage<T>) {
  const apiFetch = useApiFetch();
  const t = useTranslations('profile.historyTabs');
  const [items, setItems] = useState(initial.items);
  const [cursor, setCursor] = useState(initial.nextCursor);
  const [loading, setLoading] = useState(false);

  async function loadMore() {
    if (!cursor) return;
    setLoading(true);
    try {
      const page = await apiFetch<HistoryPage<T>>(
        `/api/me/history?type=${type}&cursor=${encodeURIComponent(cursor)}`,
      );
      setItems((current) => [...current, ...page.items]);
      setCursor(page.nextCursor);
    } catch (error) {
      toast.error(error instanceof ApiRequestError ? error.message : t('loadFailed'));
    } finally {
      setLoading(false);
    }
  }

  return { items, hasMore: cursor !== null, loading, loadMore };
}

/** The grade's pen colour: green for a good result, red for a poor one. */
function scoreTone(ratio: number) {
  if (ratio >= 0.7) return 'text-success-ink';
  if (ratio >= 0.4) return 'text-warning-ink';
  return 'text-error-ink';
}

/** A journal: rows on one ruled sheet rather than a stack of cards. */
const journalClass = 'flex flex-col rounded-card border border-border bg-card bg-margin';
const rowClass = 'flex items-center gap-4 border-b border-dashed border-border py-3 pr-3 pl-0.5';
/** The grade sits in the margin, written by hand. */
const gradeClass =
  'flex w-9 shrink-0 justify-end font-hand text-lg leading-none font-semibold whitespace-nowrap tabular-nums';

function LoadMore({ loading, onClick }: { loading: boolean; onClick: () => void }) {
  const t = useTranslations('profile.historyTabs');
  return (
    <div className="mt-4 flex justify-center">
      <Button variant="secondary" loading={loading} onClick={onClick}>
        {t('more')}
      </Button>
    </div>
  );
}

function TestsList({ initial }: { initial: HistoryPage<TestHistoryItem> }) {
  const t = useTranslations('profile.historyTabs');
  const locale = useLocale();
  const { items, hasMore, loading, loadMore } = useHistory('tests', initial);
  if (items.length === 0) {
    return (
      <EmptyState
        art={<BookOpen className="size-9 text-primary-ink" />}
        title={t('testsEmptyTitle')}
        note={t('testsEmptyNote')}
        description={t('testsEmptyText')}
        action={
          <Button asChild>
            <Link href="/practice">{t('startPractice')}</Link>
          </Button>
        }
      />
    );
  }
  return (
    <>
      <ul className={journalClass}>
        {items.map((item) => {
          const mistakes = item.mode === 'MISTAKES';
          return (
            <li key={item.id} className="last:[&>a]:border-b-0">
              <Link
                href={`/practice/test/${item.id}`}
                className={cn(
                  rowClass,
                  'transition-colors hover:bg-marker/25 focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-ring focus-visible:outline-solid',
                )}
              >
                <span
                  className={cn(
                    gradeClass,
                    scoreTone(item.total > 0 ? item.correctCount / item.total : 0),
                  )}
                >
                  {item.correctCount}/{item.total}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5 truncate font-bold">
                    {mistakes ? (
                      <>
                        <Target className="size-4 shrink-0 text-primary-ink" aria-hidden="true" />
                        {t('mistakes')}
                      </>
                    ) : (
                      localize(item.topicTitle, locale)
                    )}
                  </span>
                  <span className="block truncate text-sm text-ink-soft">
                    {item.subjectTitle ? `${localize(item.subjectTitle, locale)} · ` : ''}
                    {formatDay(item.finishedAt, locale)}
                  </span>
                </span>
                <span className="text-sm font-bold whitespace-nowrap text-primary-ink tabular-nums">
                  +{item.xpEarned} XP
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      {hasMore ? <LoadMore loading={loading} onClick={() => void loadMore()} /> : null}
    </>
  );
}

function BattlesList({ initial }: { initial: HistoryPage<BattleHistoryItem> }) {
  const t = useTranslations('profile.historyTabs');
  const locale = useLocale();
  const { items, hasMore, loading, loadMore } = useHistory('battles', initial);
  if (items.length === 0) {
    return (
      <EmptyState
        art={<Swords className="size-9 text-primary-ink" />}
        title={t('battlesEmptyTitle')}
        note={t('battlesEmptyNote')}
        description={t('battlesEmptyText')}
      />
    );
  }
  return (
    <>
      <ul className={journalClass}>
        {items.map((item) => (
          <li key={item.id} className={cn(rowClass, 'last:border-b-0')}>
            <span
              className={cn(
                gradeClass,
                // A win is highlighted with the marker; podium places in blue pen.
                item.rank === 1
                  ? 'rounded-[3px] bg-marker px-1 py-1 text-[#1c2340]'
                  : item.rank !== null && item.rank <= 3
                    ? 'text-primary-ink'
                    : 'text-ink-soft',
              )}
              aria-label={item.rank ? t('place', { rank: item.rank }) : t('noPlace')}
            >
              {item.rank ? `#${item.rank}` : '—'}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-bold">
                {item.topicTitle
                  ? localize(item.topicTitle, locale)
                  : localize(item.subjectTitle, locale)}
              </span>
              <span className="block truncate text-sm text-ink-soft">
                {t('battleMeta', {
                  players: item.players,
                  correct: item.correctCount,
                  total: item.questionCount,
                  date: formatDay(item.finishedAt, locale),
                })}
              </span>
            </span>
            <Badge variant="neutral" className="tabular-nums">
              {t('score', { score: item.score })}
            </Badge>
          </li>
        ))}
      </ul>
      {hasMore ? <LoadMore loading={loading} onClick={() => void loadMore()} /> : null}
    </>
  );
}

export function HistoryTabs({
  tests,
  battles,
}: {
  tests: HistoryPage<TestHistoryItem>;
  battles: HistoryPage<BattleHistoryItem>;
}) {
  const t = useTranslations('profile.historyTabs');
  return (
    <Tabs defaultValue="tests">
      <TabsList className="w-full sm:w-80">
        <TabsTrigger value="tests">{t('tests')}</TabsTrigger>
        <TabsTrigger value="battles">{t('battles')}</TabsTrigger>
      </TabsList>
      <TabsContent value="tests" className="mt-4">
        <TestsList initial={tests} />
      </TabsContent>
      <TabsContent value="battles" className="mt-4">
        <BattlesList initial={battles} />
      </TabsContent>
    </Tabs>
  );
}
