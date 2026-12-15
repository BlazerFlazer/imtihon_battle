'use client';

import { BookOpen, Swords, Target } from 'lucide-react';
import type { Route } from 'next';
import Link from 'next/link';
import { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ApiRequestError } from '@/lib/client/api';
import { useApiFetch } from '@/lib/client/api-context';
import type { Locale } from '@/lib/shared/constants';
import { formatDayUz } from '@/lib/shared/format';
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
      toast.error(error instanceof ApiRequestError ? error.message : 'Yuklab boʻlmadi.');
    } finally {
      setLoading(false);
    }
  }

  return { items, hasMore: cursor !== null, loading, loadMore };
}

function scoreTone(ratio: number) {
  if (ratio >= 0.7) return 'bg-success-soft text-success-ink';
  if (ratio >= 0.4) return 'bg-warning-soft text-warning-ink';
  return 'bg-error-soft text-error-ink';
}

function LoadMore({ loading, onClick }: { loading: boolean; onClick: () => void }) {
  return (
    <div className="mt-4 flex justify-center">
      <Button variant="outline" loading={loading} onClick={onClick}>
        Yana koʻrsatish
      </Button>
    </div>
  );
}

function TestsList({ initial, locale }: { initial: HistoryPage<TestHistoryItem>; locale: Locale }) {
  const { items, hasMore, loading, loadMore } = useHistory('tests', initial);
  if (items.length === 0) {
    return (
      <EmptyState
        art={<BookOpen className="size-9 text-primary" />}
        title="Hali yakunlangan test yoʻq"
        description="Birinchi testni yeching, natijalar shu yerda saqlanadi."
        action={
          <Button asChild>
            <Link href="/practice">Mashqni boshlash</Link>
          </Button>
        }
      />
    );
  }
  return (
    <>
      <ul className="flex flex-col gap-2">
        {items.map((item) => {
          const mistakes = item.mode === 'MISTAKES';
          return (
            <li key={item.id}>
              <Link
                href={`/practice/test/${item.id}` as Route}
                className="flex items-center gap-3 rounded-card border border-border bg-card p-3 transition-colors hover:border-primary/50 focus-visible:outline-3 focus-visible:outline-ring focus-visible:outline-solid"
              >
                <span
                  className={cn(
                    'grid h-11 min-w-14 place-items-center rounded-field px-2 text-sm font-extrabold tabular-nums',
                    scoreTone(item.total > 0 ? item.correctCount / item.total : 0),
                  )}
                >
                  {item.correctCount}/{item.total}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5 truncate font-bold">
                    {mistakes ? (
                      <>
                        <Target className="size-4 shrink-0 text-primary" aria-hidden="true" />
                        Xatolar ustida ishlash
                      </>
                    ) : (
                      localize(item.topicTitle, locale)
                    )}
                  </span>
                  <span className="block truncate text-sm text-muted-foreground">
                    {item.subjectTitle ? `${localize(item.subjectTitle, locale)} · ` : ''}
                    {formatDayUz(item.finishedAt)}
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

function BattlesList({
  initial,
  locale,
}: {
  initial: HistoryPage<BattleHistoryItem>;
  locale: Locale;
}) {
  const { items, hasMore, loading, loadMore } = useHistory('battles', initial);
  if (items.length === 0) {
    return (
      <EmptyState
        art={<Swords className="size-9 text-primary" />}
        title="Hali battlelarda qatnashmagansiz"
        description="Doʻstlaringiz bilan jonli bellashuvlar tez orada shu yerda koʻrinadi."
      />
    );
  }
  return (
    <>
      <ul className="flex flex-col gap-2">
        {items.map((item) => (
          <li
            key={item.id}
            className="flex items-center gap-3 rounded-card border border-border bg-card p-3"
          >
            <span
              className={cn(
                'grid h-11 min-w-14 place-items-center rounded-field px-2 text-sm font-extrabold tabular-nums',
                item.rank === 1
                  ? 'bg-gradient-pro text-pro-foreground'
                  : item.rank !== null && item.rank <= 3
                    ? 'bg-primary-soft text-primary-ink'
                    : 'bg-muted text-foreground',
              )}
              aria-label={item.rank ? `${item.rank}-oʻrin` : 'Oʻrin yoʻq'}
            >
              {item.rank ? `#${item.rank}` : '—'}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block truncate font-bold">
                {item.topicTitle
                  ? localize(item.topicTitle, locale)
                  : localize(item.subjectTitle, locale)}
              </span>
              <span className="block truncate text-sm text-muted-foreground">
                {item.players} ishtirokchi · {item.correctCount}/{item.questionCount} toʻgʻri ·{' '}
                {formatDayUz(item.finishedAt)}
              </span>
            </span>
            <Badge variant="neutral" className="tabular-nums">
              {item.score} ball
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
  locale,
}: {
  tests: HistoryPage<TestHistoryItem>;
  battles: HistoryPage<BattleHistoryItem>;
  locale: Locale;
}) {
  return (
    <Tabs defaultValue="tests">
      <TabsList className="w-full sm:w-80">
        <TabsTrigger value="tests">Testlar</TabsTrigger>
        <TabsTrigger value="battles">Battlelar</TabsTrigger>
      </TabsList>
      <TabsContent value="tests" className="mt-4">
        <TestsList initial={tests} locale={locale} />
      </TabsContent>
      <TabsContent value="battles" className="mt-4">
        <BattlesList initial={battles} locale={locale} />
      </TabsContent>
    </Tabs>
  );
}
