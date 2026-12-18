import {
  Crown,
  Flame,
  Lock,
  MessageCircleQuestion,
  Send,
  Sparkles,
  TriangleAlert,
} from 'lucide-react';
import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { redirectTo } from '@/lib/i18n/server';
import { AppShell } from '@/components/app-shell';
import { ClientMessages } from '@/components/client-messages';
import { Avatar } from '@/components/ui/avatar';
import { BadgeIcon } from '@/components/badge-icon';
import { TiltCard } from '@/components/motion/tilt-card';
import { InkCheck } from '@/components/ink/marks';
import { ruledRow } from '@/components/paper/panel';
import { ScoreSheet } from '@/components/paper/score-sheet';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { getCurrentUser } from '@/lib/auth/session';
import {
  AUTHOR_TELEGRAM_URL,
  AUTHOR_TELEGRAM_USERNAME,
  WEAK_TOPIC_ACCURACY_THRESHOLD,
  WEAK_TOPIC_MIN_ANSWERS,
} from '@/lib/shared/constants';
import { WebOnly } from '@/lib/tma/mini-app';
import { getBattleHistory, getProfileOverview, getTestHistory } from '@/lib/profile/stats';
import { formatDay, formatNumber, tashkentDateKey } from '@/lib/shared/format';
import { localize } from '@/lib/shared/localized';
import { cn } from '@/lib/utils';
import { ActivityHeatmap } from './_components/activity-heatmap';
import { HistoryTabs } from './_components/history-tabs';
import { SubjectAccuracyChart } from './_components/subject-accuracy-chart';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('profile');
  return { title: t('metaTitle') };
}

function percent(correct: number, total: number) {
  return total > 0 ? Math.round((correct / total) * 100) : 0;
}

function Section({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        'shadow-md min-w-0 rounded-card border border-border bg-card p-5 sm:p-6',
        className,
      )}
    >
      <h2 className="text-lg">{title}</h2>
      {description ? (
        <p className="mt-1 font-hand text-lg leading-tight text-primary-ink">{description}</p>
      ) : null}
      <div className="mt-5">{children}</div>
    </section>
  );
}

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) return redirectTo('/login?next=/profile');

  const [overview, tests, battles] = await Promise.all([
    getProfileOverview(user),
    getTestHistory(user.id, undefined),
    getBattleHistory(user.id, undefined),
  ]);
  const locale = await getLocale();
  const t = await getTranslations('profile');
  const tc = await getTranslations('common');
  const threshold = Math.round(WEAK_TOPIC_ACCURACY_THRESHOLD * 100);
  const { totals } = overview;
  const me = overview.user;
  const name = [me.firstName, me.lastName].filter(Boolean).join(' ');
  const earned = overview.badges.filter((badge) => badge.awardedAt).length;

  const tiles = [
    { label: t('answered'), value: formatNumber(totals.answered, locale) },
    {
      label: t('accuracy'),
      value: totals.answered > 0 ? `${percent(totals.correct, totals.answered)}%` : '—',
    },
    { label: t('tests'), value: formatNumber(totals.testsFinished, locale) },
    {
      label: t('battles'),
      value: formatNumber(totals.battlesPlayed, locale),
      hint: totals.battleWins > 0 ? t('wins', { count: totals.battleWins }) : undefined,
    },
  ];

  return (
    <AppShell>
      <h1 className="sr-only">{t('metaTitle')}</h1>

      {/* Identity and progression: a student's record book with a taped-in photo. */}
      <section className="relative overflow-hidden rounded-card border-2 border-edge bg-card shadow-(--elev-sticker)">
        <p
          aria-hidden="true"
          className="bg-dots border-b-2 border-dashed border-border bg-paper-2 px-5 py-2 font-hand text-lg leading-none text-ink-soft sm:px-6"
        >
          {t('recordBook')}
        </p>
        <div className="p-5 sm:p-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <span className="relative w-fit -rotate-2 rounded-[6px] border-2 border-edge bg-paper-2 p-1.5 shadow-[2px_2px_0_var(--edge)]">
              <Avatar name={name} src={me.photoUrl} size="xl" pro={me.isPro} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-display text-2xl leading-tight">{name}</p>
                {me.isPro ? (
                  <Badge variant="pro">
                    <Crown aria-hidden="true" />
                    PRO
                  </Badge>
                ) : null}
              </div>
              <p className="mt-1 text-sm text-ink-soft">
                {me.username ? `@${me.username} · ` : ''}
                {t('memberSince', { date: formatDay(me.memberSince, locale) })}
              </p>
              {me.isPro && me.proUntil ? (
                <p className="mt-1 text-sm font-semibold">
                  {t('proUntil', { date: formatDay(me.proUntil, locale) })}
                </p>
              ) : null}
            </div>
            {!me.isPro ? (
              <WebOnly>
                <Button asChild variant="pro" className="self-start sm:self-center">
                  <Link href={'/pro'}>{tc('getPro')}</Link>
                </Button>
              </WebOnly>
            ) : null}
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-[1fr_auto_auto] sm:items-end">
            <div>
              <div className="mb-2 flex items-baseline justify-between gap-3">
                <p className="flex items-center gap-1.5 font-display">
                  <Sparkles className="size-4 text-primary-ink" aria-hidden="true" />
                  {tc('levelN', { level: me.level })}
                </p>
                <p className="text-sm text-ink-soft tabular-nums">
                  {formatNumber(me.levelCurrent, locale)} / {formatNumber(me.levelNeeded, locale)}{' '}
                  XP
                </p>
              </div>
              <Progress
                value={me.levelCurrent}
                max={me.levelNeeded}
                aria-label={t('toNextLevel', { level: me.level + 1 })}
              />
            </div>
            {/* Streaks as two stamps. */}
            <div className="flex -rotate-2 items-center gap-3 rounded-[6px] border-2 border-warning-ink/60 bg-warning-soft px-4 py-2.5 text-warning-ink">
              <Flame className="size-6" aria-hidden="true" />
              <div>
                <p className="font-display text-lg leading-tight tabular-nums">
                  {tc('days', { count: me.streak })}
                </p>
                <p className="font-hand text-base leading-none">{t('streak')}</p>
              </div>
            </div>
            <div className="flex rotate-1 items-center gap-3 rounded-[6px] border-2 border-dashed border-border-strong/50 px-4 py-2.5">
              <div>
                <p className="font-display text-lg leading-tight tabular-nums">
                  {tc('days', { count: me.longestStreak })}
                </p>
                <p className="font-hand text-base leading-none text-ink-soft">{t('longest')}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <ScoreSheet
        label={t('totals')}
        dense
        className="mt-5"
        items={tiles.map((tile) => ({
          label: tile.label,
          value: tile.value,
          footer: tile.hint ? <span className="text-ink-soft">{tile.hint}</span> : undefined,
        }))}
      />

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Section title={t('bySubject')} description={t('bySubjectHint')}>
          {overview.subjects.length > 0 ? (
            <ClientMessages namespaces={['profile']}>
              <SubjectAccuracyChart
                rows={overview.subjects.map((subject) => ({
                  name: localize(subject.title, locale),
                  percent: percent(subject.correct, subject.total),
                  correct: subject.correct,
                  total: subject.total,
                }))}
              />
            </ClientMessages>
          ) : (
            <p className="text-sm text-ink-soft">{t('chartEmpty')}</p>
          )}
        </Section>

        <Section title={t('activity')} description={t('activityHint')}>
          <ClientMessages namespaces={['profile']}>
            <ActivityHeatmap days={overview.activity} todayKey={tashkentDateKey()} />
          </ClientMessages>
        </Section>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <Section title={t('strong')} description={t('strongHint', { percent: threshold })}>
          {overview.strongTopics.length > 0 ? (
            <ul className="flex flex-col">
              {overview.strongTopics.map((topic) => (
                <li key={topic.id} className={cn('flex items-center gap-3 py-2.5', ruledRow)}>
                  <InkCheck animate={false} className="size-6 shrink-0 text-success-ink" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold">
                      {localize(topic.title, locale)}
                    </span>
                    <span className="block text-xs text-ink-soft">
                      {localize(topic.subjectTitle, locale)} ·{' '}
                      {tc('answersN', { count: topic.total })}
                    </span>
                  </span>
                  <span className="font-hand text-2xl leading-none text-success-ink tabular-nums">
                    {percent(topic.correct, topic.total)}%
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-ink-soft">
              {t('strongEmpty', { count: WEAK_TOPIC_MIN_ANSWERS, percent: threshold })}
            </p>
          )}
        </Section>

        <Section title={t('weak')} description={t('weakHint', { percent: threshold })}>
          {overview.weakTopics.length > 0 ? (
            <>
              <ul className="flex flex-col">
                {overview.weakTopics.map((topic) => (
                  <li key={topic.id} className={cn('flex items-center gap-3 py-2.5', ruledRow)}>
                    <TriangleAlert
                      className="size-5 shrink-0 text-warning-ink"
                      aria-hidden="true"
                    />
                    <span className="min-w-0 flex-1">
                      <Link
                        href={`/practice/${topic.examSlug}/${topic.subjectSlug}`}
                        className="block truncate font-bold underline-offset-4 hover:underline focus-visible:outline-3 focus-visible:outline-ring focus-visible:outline-solid"
                      >
                        {localize(topic.title, locale)}
                      </Link>
                      <span className="block text-xs text-ink-soft">
                        {localize(topic.subjectTitle, locale)} ·{' '}
                        {tc('answersN', { count: topic.total })}
                      </span>
                    </span>
                    <span className="font-hand text-2xl leading-none text-error-ink tabular-nums">
                      {percent(topic.correct, topic.total)}%
                    </span>
                  </li>
                ))}
              </ul>
              <Button asChild variant="secondary" fullWidth className="mt-5">
                <Link href={'/practice/mistakes'}>{t('fixMistakes')}</Link>
              </Button>
            </>
          ) : (
            <p className="text-sm text-ink-soft">{t('weakEmpty')}</p>
          )}
        </Section>
      </div>

      <Section
        title={t('badges')}
        description={t('badgesCount', { earned, total: overview.badges.length })}
        className="mt-4"
      >
        {/* On phones the badges are a snapping strip with depth; wider screens get the grid. */}
        <ul className="max-sm:depth-carousel sm:grid sm:grid-cols-3 sm:gap-3 lg:grid-cols-6">
          {overview.badges.map((badge) => {
            const owned = badge.awardedAt !== null;
            return (
              <li key={badge.code} className="flex flex-col items-center gap-2 p-2 text-center">
                {/* Earned badges are stamped on halftone; the rest are dashed outlines. Earned ones
                    lean toward the cursor like a coin in the light. */}
                <TiltCard
                  max={owned ? 14 : 0}
                  shadow={false}
                  radius="rounded-full"
                  className="size-20"
                >
                  <span
                    className={cn(
                      'relative grid size-20 place-items-center rounded-full border-2',
                      owned
                        ? 'border-edge bg-card shadow-[2px_2px_0_var(--edge)] odd:-rotate-3'
                        : 'border-dashed border-border-strong/40',
                    )}
                  >
                    {owned ? (
                      <span
                        aria-hidden="true"
                        className="bg-halftone absolute inset-1 rounded-full text-primary/25"
                      />
                    ) : null}
                    <span className="relative">
                      <BadgeIcon code={badge.code} owned={owned} />
                    </span>
                    {!owned ? (
                      <Lock className="absolute -right-0.5 -bottom-0.5 size-6 rounded-full border-2 border-border-strong/40 bg-card p-0.5 text-ink-soft" />
                    ) : null}
                  </span>
                </TiltCard>
                <span className="text-sm font-bold">{localize(badge.title, locale)}</span>
                <span
                  className={cn(
                    'text-xs',
                    owned ? 'font-hand text-base leading-none text-primary-ink' : 'text-ink-soft',
                  )}
                >
                  {owned && badge.awardedAt
                    ? formatDay(badge.awardedAt, locale)
                    : localize(badge.description, locale)}
                </span>
              </li>
            );
          })}
        </ul>
      </Section>

      <Section title={t('history')} className="mt-4">
        <ClientMessages namespaces={['profile']}>
          <HistoryTabs tests={tests} battles={battles} />
        </ClientMessages>
      </Section>

      <Card
        variant="sticker"
        tape
        tilt="right"
        className="mt-8 flex flex-col gap-4 bg-marker/40 p-5 sm:flex-row sm:items-center"
      >
        <MessageCircleQuestion className="size-10 shrink-0 text-primary-ink" aria-hidden="true" />
        <div className="flex-1">
          <h2 className="text-lg">{tc('feedbackTitle')}</h2>
          <p className="text-sm text-ink-soft">
            {tc('feedbackText')}{' '}
            <span className="font-bold text-foreground">@{AUTHOR_TELEGRAM_USERNAME}</span>
          </p>
        </div>
        <Button asChild variant="secondary" leftIcon={<Send />}>
          <a href={AUTHOR_TELEGRAM_URL} target="_blank" rel="noopener noreferrer">
            {tc('feedbackButton')}
          </a>
        </Button>
      </Card>
    </AppShell>
  );
}
