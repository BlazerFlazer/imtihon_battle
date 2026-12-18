import type { Metadata, Route } from 'next';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { redirectTo } from '@/lib/i18n/server';
import { AppShell } from '@/components/app-shell';
import { PageHeader } from '@/components/paper/page-header';
import { Button } from '@/components/ui/button';
import { Check } from '@/components/icons';
import { EmptyState } from '@/components/ui/empty-state';
import { getCurrentUser } from '@/lib/auth/session';
import { getRanking } from '@/lib/progress/leaderboard';
import {
  BATTLE_RANKED_MIN_PLAYERS,
  RANKED_PRACTICE_QUESTIONS_PER_DAY,
} from '@/lib/shared/constants';
import {
  LEADERBOARD_PERIODS,
  LEADERBOARD_SCOPES,
  type LeaderboardPeriod,
  type LeaderboardScope,
} from '@/lib/shared/ranking';
import { cn } from '@/lib/utils';
import { RankingList } from './_components/ranking-list';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('leaderboard');
  return { title: t('metaTitle') };
}

type Translate = Awaited<ReturnType<typeof getTranslations<'leaderboard'>>>;

function pick<T extends string>(
  value: string | string[] | undefined,
  allowed: readonly T[],
  fallback: T,
): T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value)
    ? (value as T)
    : fallback;
}

function href(period: LeaderboardPeriod, scope: LeaderboardScope): Route {
  return `/leaderboard?period=${period}&scope=${scope}`;
}

function timeLeft(t: Translate, iso: string, now: Date): string {
  const minutes = Math.max(0, Math.round((new Date(iso).getTime() - now.getTime()) / 60_000));
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  if (days > 0) return t('daysHours', { days, hours });
  if (hours > 0) return t('hoursMinutes', { hours, minutes: minutes % 60 });
  return t('minutes', { minutes });
}

export default async function LeaderboardPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await getCurrentUser();
  if (!user) return redirectTo('/login?next=/leaderboard');
  const params = await searchParams;
  const period = pick(params.period, LEADERBOARD_PERIODS, 'week');
  const scope = pick(params.scope, LEADERBOARD_SCOPES, 'global');
  const now = new Date();
  const ranking = await getRanking(user, period, scope, now);
  const onlyMe = scope === 'friends' && ranking.entries.length <= 1;
  const t = await getTranslations('leaderboard');
  const periodLabels: Record<LeaderboardPeriod, string> = { week: t('week'), all: t('all') };
  const scopeLabels: Record<LeaderboardScope, string> = {
    global: t('global'),
    friends: t('friends'),
  };

  return (
    <AppShell>
      <PageHeader
        title={t('title')}
        description={
          <span className="flex items-center gap-2">
            <Check className="size-4 shrink-0 text-success" />
            {t('fair')}
          </span>
        }
        actions={
          <Button variant="secondary" size="sm" asChild>
            <Link href={'/friends'}>{t('invite')}</Link>
          </Button>
        }
      />

      <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <SegmentNav
          label={t('period')}
          items={LEADERBOARD_PERIODS.map((option) => ({
            key: option,
            label: periodLabels[option],
            href: href(option, scope),
            active: option === period,
          }))}
        />
        <SegmentNav
          label={t('scope')}
          items={LEADERBOARD_SCOPES.map((option) => ({
            key: option,
            label: scopeLabels[option],
            href: href(period, option),
            active: option === scope,
          }))}
        />
      </div>

      {period === 'week' ? (
        <p className="mt-4 text-sm text-ink-soft">
          {t('resets', { time: timeLeft(t, ranking.weekEndsAt, now) })}
        </p>
      ) : null}

      <div className="mt-4">
        {onlyMe ? (
          <EmptyState
            title={t('friendsEmptyTitle')}
            description={t('friendsEmptyText')}
            action={
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button asChild>
                  <Link href={'/friends'}>{t('inviteLink')}</Link>
                </Button>
                <Button variant="secondary" asChild>
                  <Link href={'/battle'}>{t('startBattle')}</Link>
                </Button>
              </div>
            }
          />
        ) : ranking.entries.length === 0 ? (
          <EmptyState
            title={t('weekEmptyTitle')}
            description={t('weekEmptyText')}
            action={
              <Button asChild>
                <Link href={'/practice'}>{t('practice')}</Link>
              </Button>
            }
          />
        ) : (
          <>
            <RankingList
              entries={ranking.entries}
              me={ranking.me}
              meId={ranking.meId}
              label={t('listLabel', {
                period: periodLabels[period].toLowerCase(),
                scope: scopeLabels[scope].toLowerCase(),
              })}
            />
            {scope === 'global' &&
            !ranking.me &&
            !ranking.entries.some((e) => e.userId === user.id) ? (
              <p className="border-b border-border py-4 font-semibold">
                {period === 'week' ? t('notInWeek') : t('notInAll')}
              </p>
            ) : null}
          </>
        )}
      </div>

      <p className="mt-8 max-w-prose text-sm text-ink-soft">
        {t('rules', {
          count: RANKED_PRACTICE_QUESTIONS_PER_DAY,
          players: BATTLE_RANKED_MIN_PLAYERS,
        })}
      </p>
    </AppShell>
  );
}

function SegmentNav({
  label,
  items,
}: {
  label: string;
  items: { key: string; label: string; href: Route; active: boolean }[];
}) {
  return (
    <nav aria-label={label} className="flex gap-6 border-b border-border">
      {items.map((item) => (
        <Link
          key={item.key}
          href={item.href}
          scroll={false}
          aria-current={item.active ? 'page' : undefined}
          className={cn(
            '-mb-px grid min-h-11 place-items-center border-b-2 font-semibold whitespace-nowrap transition-colors duration-100',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
            item.active
              ? 'border-foreground text-foreground'
              : 'border-transparent text-ink-soft hover:text-foreground',
          )}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
