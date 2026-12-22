import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { redirectTo } from '@/lib/i18n/server';
import { AppShell } from '@/components/app-shell';
import { ClientMessages } from '@/components/client-messages';
import { Avatar } from '@/components/ui/avatar';
import { BadgeIcon } from '@/components/badge-icon';
import { Panel, ruledRow } from '@/components/paper/panel';
import { ScoreSheet } from '@/components/paper/score-sheet';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { getCurrentUser } from '@/lib/auth/session';
import {
  AUTHOR_TELEGRAM_URL,
  AUTHOR_TELEGRAM_USERNAME,
  WEAK_TOPIC_ACCURACY_THRESHOLD,
  WEAK_TOPIC_MIN_ANSWERS,
  AVATAR_FRAMES,
  STREAK_MILESTONES,
  type AvatarFrame,
} from '@/lib/shared/constants';
import { listTitles } from '@/lib/progress/titles';
import { titleKey, type TitleView } from '@/lib/shared/titles';
import { WebOnly } from '@/lib/tma/mini-app';
import { getBattleHistory, getProfileOverview, getTestHistory } from '@/lib/profile/stats';
import { formatDay, formatNumber, tashkentDateKey } from '@/lib/shared/format';
import { localize } from '@/lib/shared/localized';
import { cn } from '@/lib/utils';
import { ActivityHeatmap } from './_components/activity-heatmap';
import { DeleteAccount } from './_components/delete-account';
import { HistoryTabs } from './_components/history-tabs';
import { SettingsPanel } from './_components/settings-panel';
import { Mashal } from '@/components/mashal';
import { settingsView } from '@/lib/profile/settings';
import { streakAtRisk } from '@/lib/shared/progression';
import { SubjectAccuracyChart } from './_components/subject-accuracy-chart';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('profile');
  return { title: t('metaTitle') };
}

function percent(correct: number, total: number) {
  return total > 0 ? Math.round((correct / total) * 100) : 0;
}

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) return redirectTo('/login?next=/profile');

  const [overview, tests, battles, titles] = await Promise.all([
    getProfileOverview(user),
    getTestHistory(user.id, undefined),
    getBattleHistory(user.id, undefined),
    listTitles(user.id),
  ]);
  const locale = await getLocale();
  const t = await getTranslations('profile');
  const tc = await getTranslations('common');
  const threshold = Math.round(WEAK_TOPIC_ACCURACY_THRESHOLD * 100);
  const { totals } = overview;
  const me = overview.user;
  const name = [me.firstName, me.lastName].filter(Boolean).join(' ');
  const earned = overview.badges.filter((badge) => badge.awardedAt).length;
  const titleName = (title: TitleView) =>
    tc(`titles.${title.code}`, {
      subject: title.subjectTitle ? localize(title.subjectTitle, locale) : '',
    });
  const shownTitle = titles.find(
    (title) => titleKey(title.code, title.subjectId) === user.titleCode,
  );
  const frame = (AVATAR_FRAMES as readonly string[]).includes(user.avatarFrame ?? '')
    ? (user.avatarFrame as AvatarFrame)
    : null;

  const tiles = [
    { label: t('answered'), value: formatNumber(totals.answered, locale) },
    {
      label: t('accuracy'),
      value: totals.answered > 0 ? `${percent(totals.correct, totals.answered)}%` : '0%',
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
      <header className="flex flex-col gap-6 sm:flex-row sm:items-center">
        <Avatar name={name} src={me.photoUrl} size="xl" pro={me.isPro} frame={frame} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="title text-[2.5rem] break-words sm:text-4xl">{name}</h1>
            {me.isPro ? <Badge variant="pro">PRO</Badge> : null}
          </div>
          {shownTitle ? (
            <p className="mt-1 flex items-center gap-2 title text-xl">
              <span aria-hidden="true" className="size-2.5 shrink-0 bg-lime" />
              {titleName(shownTitle)}
            </p>
          ) : null}
          {me.streak >= STREAK_MILESTONES[0] ? (
            <p className="mt-1 font-semibold">{tc('moments.identity')}</p>
          ) : null}
          <p className="mt-1 text-ink-soft">
            {me.username ? `@${me.username}, ` : ''}
            {t('memberSince', { date: formatDay(me.memberSince, locale) })}
          </p>
          {me.isPro && me.proUntil ? (
            <p className="mt-1 font-semibold">
              {t('proUntil', { date: formatDay(me.proUntil, locale) })}
            </p>
          ) : null}
        </div>
        {!me.isPro ? (
          <WebOnly>
            <Button asChild className="self-start sm:self-center">
              <Link href={'/pro'}>{tc('getPro')}</Link>
            </Button>
          </WebOnly>
        ) : null}
      </header>

      {/* Level and streaks: one ruled strip, figures in mono. */}
      <dl className="mt-8 grid gap-6 border-y-2 border-border-strong py-6 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:gap-10">
        <div>
          <div className="flex items-baseline justify-between gap-4">
            <dt className="title text-2xl">{tc('levelN', { level: me.level })}</dt>
            <dd className="data text-sm text-ink-soft">
              {formatNumber(me.levelCurrent, locale)}/{formatNumber(me.levelNeeded, locale)} XP
            </dd>
          </div>
          <Progress
            value={me.levelCurrent}
            max={me.levelNeeded}
            className="mt-3"
            aria-label={t('toNextLevel', { level: me.level + 1 })}
          />
        </div>
        <div>
          <dt className="text-sm text-ink-soft">{t('streak')}</dt>
          <dd className="mt-1 flex items-end gap-2">
            <Mashal
              streak={me.streak}
              dim={streakAtRisk(user.streak, user.lastActiveDate, undefined, user.lastFreezeWeek)}
              label={t('streak')}
              className="h-10 w-7.5"
            />
            <span className="data text-3xl font-semibold">{me.streak}</span>
            <span>{tc('daysUnit', { count: me.streak })}</span>
          </dd>
        </div>
        <div>
          <dt className="text-sm text-ink-soft">{t('longest')}</dt>
          <dd className="mt-1 flex items-baseline gap-2">
            <span className="data text-3xl font-semibold">{me.longestStreak}</span>
            <span>{tc('daysUnit', { count: me.longestStreak })}</span>
          </dd>
        </div>
      </dl>

      <ScoreSheet
        label={t('totals')}
        dense
        className="mt-8"
        items={tiles.map((tile) => ({
          label: tile.label,
          value: tile.value,
          footer: tile.hint ? <span className="text-ink-soft">{tile.hint}</span> : undefined,
        }))}
      />

      <div className="mt-12 grid gap-12 xl:grid-cols-2">
        <Panel title={t('bySubject')} className="min-w-0">
          <p className="mt-1 text-ink-soft">{t('bySubjectHint')}</p>
          <div className="mt-6">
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
              <p className="text-ink-soft">{t('chartEmpty')}</p>
            )}
          </div>
        </Panel>

        <Panel title={t('activity')} className="min-w-0">
          <p className="mt-1 text-ink-soft">{t('activityHint')}</p>
          <div className="mt-6">
            <ClientMessages namespaces={['profile']}>
              <ActivityHeatmap days={overview.activity} todayKey={tashkentDateKey()} />
            </ClientMessages>
          </div>
        </Panel>
      </div>

      <div className="mt-12 grid gap-12 md:grid-cols-2">
        <Panel title={t('strong')} className="min-w-0">
          <p className="mt-1 text-ink-soft">{t('strongHint', { percent: threshold })}</p>
          {overview.strongTopics.length > 0 ? (
            <ul className="mt-4 flex flex-col">
              {overview.strongTopics.map((topic) => (
                <li key={topic.id} className={cn('flex items-center gap-4 py-3', ruledRow)}>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">
                      {localize(topic.title, locale)}
                    </span>
                    <span className="block text-sm text-ink-soft">
                      {localize(topic.subjectTitle, locale)},{' '}
                      {tc('answersN', { count: topic.total })}
                    </span>
                  </span>
                  <span className="data text-xl font-semibold text-success">
                    {percent(topic.correct, topic.total)}%
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-ink-soft">
              {t('strongEmpty', { count: WEAK_TOPIC_MIN_ANSWERS, percent: threshold })}
            </p>
          )}
        </Panel>

        <Panel title={t('weak')} className="min-w-0">
          <p className="mt-1 text-ink-soft">{t('weakHint', { percent: threshold })}</p>
          {overview.weakTopics.length > 0 ? (
            <>
              <ul className="mt-4 flex flex-col">
                {overview.weakTopics.map((topic) => (
                  <li key={topic.id} className={cn('flex items-center gap-4 py-3', ruledRow)}>
                    <span className="min-w-0 flex-1">
                      <Link
                        href={`/practice/${topic.examSlug}/${topic.subjectSlug}`}
                        className="block truncate link-ink font-semibold"
                      >
                        {localize(topic.title, locale)}
                      </Link>
                      <span className="block text-sm text-ink-soft">
                        {localize(topic.subjectTitle, locale)},{' '}
                        {tc('answersN', { count: topic.total })}
                      </span>
                    </span>
                    <span className="data text-xl font-semibold text-error-ink">
                      {percent(topic.correct, topic.total)}%
                    </span>
                  </li>
                ))}
              </ul>
              <Button asChild variant="secondary" className="mt-6">
                <Link href={'/practice/mistakes'}>{t('fixMistakes')}</Link>
              </Button>
            </>
          ) : (
            <p className="mt-4 text-ink-soft">{t('weakEmpty')}</p>
          )}
        </Panel>
      </div>

      <Panel
        title={t('badges')}
        action={
          <span className="data text-ink-soft">
            {earned}/{overview.badges.length}
          </span>
        }
        className="mt-12"
      >
        <p className="sr-only">{t('badgesCount', { earned, total: overview.badges.length })}</p>
        <ul className="mt-6 grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 lg:grid-cols-6">
          {overview.badges.map((badge) => {
            const owned = badge.awardedAt !== null;
            return (
              <li key={badge.code} className="flex flex-col items-start gap-2">
                <BadgeIcon code={badge.code} owned={owned} />
                <span className="font-semibold">{localize(badge.title, locale)}</span>
                <span className={cn('text-sm', owned ? 'data' : 'text-ink-soft')}>
                  {owned && badge.awardedAt
                    ? formatDay(badge.awardedAt, locale)
                    : localize(badge.description, locale)}
                </span>
              </li>
            );
          })}
        </ul>
      </Panel>

      <Panel
        title={t('titlesHeading')}
        action={<span className="data text-ink-soft">{titles.length}</span>}
        className="mt-12"
      >
        {titles.length ? (
          <ul className="mt-4 border-t border-border">
            {titles.map((title) => (
              <li
                key={titleKey(title.code, title.subjectId)}
                className="flex flex-col gap-1 border-b border-border py-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
              >
                <span className="title text-xl">{titleName(title)}</span>
                <span className="flex gap-4 text-sm text-ink-soft">
                  <span>
                    {tc(`titleHints.${title.code}`, {
                      count: title.threshold,
                      subject: title.subjectTitle ? localize(title.subjectTitle, locale) : '',
                    })}
                  </span>
                  <span className="shrink-0 data">{formatDay(title.awardedAt, locale)}</span>
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-4 text-ink-soft">{t('titlesEmpty')}</p>
        )}
      </Panel>

      <Panel title={t('history')} className="mt-12">
        <div className="mt-4">
          <ClientMessages namespaces={['profile']}>
            <HistoryTabs tests={tests} battles={battles} />
          </ClientMessages>
        </div>
      </Panel>

      <section className="mt-12 flex flex-col gap-4 rounded-sm border-2 border-border-strong p-6 sm:flex-row sm:items-center">
        <div className="flex-1">
          <h2 className="title text-2xl">{tc('feedbackTitle')}</h2>
          <p className="mt-1 text-ink-soft">
            {tc('feedbackText')}{' '}
            <span className="font-semibold text-foreground">@{AUTHOR_TELEGRAM_USERNAME}</span>
          </p>
        </div>
        <Button asChild variant="secondary">
          <a href={AUTHOR_TELEGRAM_URL} target="_blank" rel="noopener noreferrer">
            {tc('feedbackButton')}
          </a>
        </Button>
      </section>

      <Panel title={t('settings')} className="mt-12">
        <ClientMessages namespaces={['profile', 'dashboard']}>
          <SettingsPanel
            initial={settingsView(user)}
            titles={titles.map((title) => ({
              key: titleKey(title.code, title.subjectId),
              name: titleName(title),
            }))}
          />
        </ClientMessages>
      </Panel>

      {/* Inside Telegram the next launch signs in again and would start a new account at once. */}
      <WebOnly>
        <ClientMessages namespaces={['profile']}>
          <DeleteAccount />
        </ClientMessages>
      </WebOnly>
    </AppShell>
  );
}
