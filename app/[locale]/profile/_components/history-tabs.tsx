'use client';

import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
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

/** Green for a good result, pink for a poor one, plain ink in between. */
function scoreTone(ratio: number) {
  if (ratio >= 0.7) return 'text-success';
  if (ratio >= 0.4) return 'text-foreground';
  return 'text-error-ink';
}

/** Rows on one ruled list rather than a stack of cards. */
const journalClass = 'flex flex-col border-t border-border';
const rowClass = 'flex min-h-16 items-center gap-4 border-b border-border py-3 pr-2';
/** The grade leads the row, in mono. */
const gradeClass = 'data w-12 shrink-0 text-base font-semibold whitespace-nowrap';

function LoadMore({ loading, onClick }: { loading: boolean; onClick: () => void }) {
  const t = useTranslations('profile.historyTabs');
  return (
    <div className="mt-4">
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
        title={t('testsEmptyTitle')}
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
            <li key={item.id}>
              <Link
                href={`/practice/test/${item.id}`}
                className={cn(
                  rowClass,
                  'transition-colors duration-100 hover:bg-surface-2 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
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
                  <span className="block truncate font-semibold">
                    {mistakes ? t('mistakes') : localize(item.topicTitle, locale)}
                  </span>
                  <span className="block truncate text-sm text-ink-soft">
                    {item.subjectTitle ? `${localize(item.subjectTitle, locale)}, ` : ''}
                    {formatDay(item.finishedAt, locale)}
                  </span>
                </span>
                <span className="data text-sm whitespace-nowrap text-ink-soft">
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
    return <EmptyState title={t('battlesEmptyTitle')} description={t('battlesEmptyText')} />;
  }
  return (
    <>
      <ul className={journalClass}>
        {items.map((item) => (
          <li key={item.id} className={rowClass}>
            <span
              className={cn(
                gradeClass,
                // A win is a lime square with an ink edge; other places are plain numbers.
                item.rank === 1
                  ? 'grid h-8 place-items-center rounded-xs border-2 border-foreground bg-lime text-forest'
                  : item.rank !== null && item.rank <= 3
                    ? 'text-foreground'
                    : 'text-ink-soft',
              )}
              aria-label={item.rank ? t('place', { rank: item.rank }) : t('noPlace')}
            >
              {item.rank ? `#${item.rank}` : ''}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-semibold">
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
            <span className="data text-sm whitespace-nowrap">
              {t('score', { score: item.score })}
            </span>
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
