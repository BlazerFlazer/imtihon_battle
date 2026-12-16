import { CalendarClock, ShieldCheck, Swords, UserPlus, Users } from 'lucide-react';
import type { Metadata, Route } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { AppShell } from '@/components/app-shell';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { getCurrentUser } from '@/lib/auth/session';
import { getRanking } from '@/lib/progress/leaderboard';
import {
  LEADERBOARD_PERIODS,
  LEADERBOARD_SCOPES,
  type LeaderboardPeriod,
  type LeaderboardScope,
} from '@/lib/shared/ranking';
import { cn } from '@/lib/utils';
import { RankingList } from './_components/ranking-list';

export const metadata: Metadata = { title: 'Reyting' };

const periodLabels: Record<LeaderboardPeriod, string> = { week: 'Bu hafta', all: 'Umumiy' };
const scopeLabels: Record<LeaderboardScope, string> = { global: 'Hamma', friends: 'Doʻstlar' };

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
  return `/leaderboard?period=${period}&scope=${scope}` as Route;
}

function timeLeft(iso: string, now: Date): string {
  const minutes = Math.max(0, Math.round((new Date(iso).getTime() - now.getTime()) / 60_000));
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  if (days > 0) return `${days} kun ${hours} soat`;
  if (hours > 0) return `${hours} soat ${minutes % 60} daqiqa`;
  return `${minutes} daqiqa`;
}

export default async function LeaderboardPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect('/login?next=/leaderboard' as Route);
  const params = await searchParams;
  const period = pick(params.period, LEADERBOARD_PERIODS, 'week');
  const scope = pick(params.scope, LEADERBOARD_SCOPES, 'global');
  const now = new Date();
  const ranking = await getRanking(user, period, scope, now);
  const onlyMe = scope === 'friends' && ranking.entries.length <= 1;

  return (
    <AppShell>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">Reyting</h1>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
            <ShieldCheck className="size-4 shrink-0 text-success-ink" aria-hidden="true" />
            Oʻrin faqat bilim bilan olinadi: uni sotib olib boʻlmaydi.
          </p>
        </div>
        <Button variant="secondary" size="sm" leftIcon={<UserPlus />} asChild>
          <Link href={'/friends' as Route}>Doʻst taklif qilish</Link>
        </Button>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SegmentNav
          label="Davr"
          items={LEADERBOARD_PERIODS.map((option) => ({
            key: option,
            label: periodLabels[option],
            href: href(option, scope),
            active: option === period,
          }))}
        />
        <SegmentNav
          label="Kimlar bilan"
          items={LEADERBOARD_SCOPES.map((option) => ({
            key: option,
            label: scopeLabels[option],
            href: href(period, option),
            active: option === scope,
          }))}
        />
      </div>

      {period === 'week' ? (
        <p className="mt-4 flex items-center gap-2 text-sm font-semibold text-muted-foreground">
          <CalendarClock className="size-4 shrink-0" aria-hidden="true" />
          Haftalik reyting {timeLeft(ranking.weekEndsAt, now)}dan keyin yangilanadi (dushanba
          00:00).
        </p>
      ) : null}

      <div className="mt-4">
        {onlyMe ? (
          <EmptyState
            art={<Users className="size-10" aria-hidden="true" />}
            title="Doʻstlar reytingi hali boʻsh"
            description="Doʻstlaringizni taklif qiling yoki battledan keyin raqiblarni bir bosishda qoʻshing."
            action={
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button leftIcon={<UserPlus />} asChild>
                  <Link href={'/friends' as Route}>Taklif havolasi</Link>
                </Button>
                <Button variant="secondary" leftIcon={<Swords />} asChild>
                  <Link href={'/battle' as Route}>Battle boshlash</Link>
                </Button>
              </div>
            }
          />
        ) : ranking.entries.length === 0 ? (
          <EmptyState
            art={<CalendarClock className="size-10" aria-hidden="true" />}
            title="Bu hafta hali hech kim XP toʻplamadi"
            description="Birinchi boʻling: test yeching yoki battle oʻynang."
            action={
              <Button asChild>
                <Link href={'/practice' as Route}>Mashq qilish</Link>
              </Button>
            }
          />
        ) : (
          <>
            <RankingList
              entries={ranking.entries}
              me={ranking.me}
              meId={ranking.meId}
              label={`${periodLabels[period]} reyting, ${scopeLabels[scope].toLowerCase()}`}
            />
            {scope === 'global' &&
            !ranking.me &&
            !ranking.entries.some((e) => e.userId === user.id) ? (
              <p className="mt-4 rounded-card border border-dashed border-border p-4 text-center text-sm text-muted-foreground">
                {period === 'week'
                  ? 'Bu hafta hali XP toʻplamadingiz. Bitta test ham sizni jadvalga olib chiqadi.'
                  : 'Reytingga chiqish uchun test yeching yoki battle oʻynang.'}
              </p>
            ) : null}
          </>
        )}
      </div>

      <p className="mt-6 text-xs text-muted-foreground">
        Reyting XP: mashqda kuniga birinchi 15 ta savol va kamida 2 kishilik battlelar hisoblanadi.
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
    <nav
      aria-label={label}
      className="grid grid-cols-2 gap-1 rounded-button bg-muted p-1 sm:inline-grid"
    >
      {items.map((item) => (
        <Link
          key={item.key}
          href={item.href}
          scroll={false}
          aria-current={item.active ? 'page' : undefined}
          className={cn(
            'grid min-h-11 place-items-center rounded-field px-5 text-sm font-bold transition-colors',
            'focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
            item.active
              ? 'bg-card text-foreground shadow-(--elev-sm)'
              : 'text-muted-foreground hover:text-foreground',
          )}
        >
          {item.label}
        </Link>
      ))}
    </nav>
  );
}
