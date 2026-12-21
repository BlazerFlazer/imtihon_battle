import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { redirectTo } from '@/lib/i18n/server';
import { percent } from '@/components/practice/accuracy';
import { AnimatedNumber } from '@/components/ui/animated-number';
import { AppShell } from '@/components/app-shell';
import { ArrowRight } from '@/components/icons';
import { PageHeader } from '@/components/paper/page-header';
import { Panel } from '@/components/paper/panel';
import { ScoreSheet } from '@/components/paper/score-sheet';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { getCurrentUser } from '@/lib/auth/session';
import { getCatalog } from '@/lib/practice/catalog';
import { getWeakTopics } from '@/lib/practice/mistakes';
import { getDailyUsage } from '@/lib/practice/usage';
import { getResumableAttempt } from '@/lib/profile/dashboard';
import { getMyPlaces } from '@/lib/progress/leaderboard';
import { PRO_HREF } from '@/lib/routes';
import { WebOnly } from '@/lib/tma/mini-app';
import { localize } from '@/lib/shared/localized';
import { currentStreak, levelProgress, streakAtRisk } from '@/lib/shared/progression';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('dashboard');
  return { title: t('metaTitle') };
}

const rowLink =
  'group flex min-h-14 items-center gap-4 border-b border-border py-3 transition-colors duration-100 hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid';

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) return redirectTo('/login?next=/dashboard');

  const [usage, resumable, weak, catalog, places] = await Promise.all([
    getDailyUsage(user),
    getResumableAttempt(user.id),
    getWeakTopics(user.id, 3),
    getCatalog(),
    getMyPlaces(user),
  ]);
  const streak = currentStreak(user.streak, user.lastActiveDate, undefined, user.lastFreezeWeek);
  const atRisk = streakAtRisk(user.streak, user.lastActiveDate, undefined, user.lastFreezeWeek);
  const locale = await getLocale();
  const t = await getTranslations('dashboard');
  const tc = await getTranslations('common');
  const greeting =
    streak >= 7
      ? t('greetStreak', { count: streak })
      : streak > 0
        ? t('greetKeep')
        : t('greetStart');
  const level = levelProgress(user.xp);
  const subjects = catalog.flatMap((exam) => exam.subjects.map((subject) => ({ exam, subject })));

  return (
    <AppShell>
      <PageHeader title={t('hello', { name: user.firstName })} note={greeting} />

      {resumable ? (
        // The one thing to do next, when a test was left half done.
        <section
          aria-labelledby="resume-title"
          className="mt-8 flex flex-col gap-4 rounded-sm border-2 border-border-strong p-5 sm:flex-row sm:items-center sm:gap-8"
        >
          <div className="min-w-0 flex-1">
            <h2 id="resume-title" className="title text-2xl">
              {t('resumeTitle')}
            </h2>
            <p className="mt-1 truncate text-sm text-ink-soft">
              {resumable.mode === 'MISTAKES'
                ? t('mistakesMode')
                : `${localize(resumable.topicTitle, locale)}, ${localize(resumable.subjectTitle, locale)}`}
            </p>
            <div className="mt-3 flex items-center gap-3">
              <Progress
                value={resumable.answeredCount}
                max={resumable.total}
                className="max-w-72"
                aria-label={t('testProgress')}
              />
              <span className="data text-sm">
                {resumable.answeredCount}/{resumable.total}
              </span>
            </div>
          </div>
          <Button asChild size="lg">
            <Link href={`/practice/test/${resumable.id}`}>{tc('continue')}</Link>
          </Button>
        </section>
      ) : null}

      <ScoreSheet
        label={t('today')}
        className="mt-8"
        items={[
          {
            label: tc('levelN', { level: level.level }),
            value: <AnimatedNumber value={user.xp} suffix=" XP" />,
            footer: (
              <>
                <Progress
                  value={level.current}
                  max={level.needed}
                  aria-label={t('xpToNext', {
                    next: level.level + 1,
                    xp: level.needed - level.current,
                  })}
                />
                <Link href={'/leaderboard'} className="mt-3 inline-block link-ink">
                  {places.week ? t('weekPlace', { rank: places.week.rank }) : t('joinWeek')}
                </Link>
              </>
            ),
          },
          {
            label: t('streak'),
            value: (
              <>
                {streak}
                <span className="ml-2 font-sans text-sm font-semibold text-ink-soft">
                  {tc('daysUnit', { count: streak })}
                </span>
              </>
            ),
            footer: atRisk ? (
              <span className="font-semibold text-error-ink">{t('streakRisk')}</span>
            ) : (
              <span className="text-ink-soft">
                {t('longest', { days: tc('days', { count: user.longestStreak }) })}
              </span>
            ),
          },
          usage.limit === null
            ? {
                label: t('todayQuestions'),
                value: t('unlimited'),
                face: 'word' as const,
                footer: (
                  <span className="text-ink-soft">{t('proSolved', { count: usage.used })}</span>
                ),
              }
            : {
                label: t('todayQuestions'),
                value: (
                  <>
                    {usage.remaining}/{usage.limit}
                    <span className="ml-2 font-sans text-sm font-semibold text-ink-soft">
                      {t('left')}
                    </span>
                  </>
                ),
                footer: (
                  <Progress
                    value={usage.remaining ?? 0}
                    max={usage.limit}
                    tone={usage.remaining === 0 ? 'warning' : 'success'}
                    aria-label={t('freeLeft')}
                  />
                ),
              },
        ]}
      />

      {/* Battles live on the forest screen, the same as on the landing. */}
      <section
        aria-labelledby="battle-title"
        className="dark mt-8 grid gap-6 rounded-sm bg-background p-6 text-foreground sm:p-8 lg:grid-cols-12 lg:items-end"
      >
        <div className="lg:col-span-7">
          <h2 id="battle-title" className="title text-4xl sm:text-5xl">
            {t('battleTitle')}
          </h2>
          <p className="mt-3 max-w-prose text-ink-soft">{t('battleText')}</p>
        </div>
        <div className="flex flex-col gap-3 min-[420px]:flex-row lg:col-span-5 lg:justify-end">
          <Button asChild size="lg">
            <Link href={'/battle'}>{t('startBattle')}</Link>
          </Button>
          <Button asChild size="lg" variant="secondary">
            <Link href={'/battle#join'}>{t('withCode')}</Link>
          </Button>
        </div>
      </section>

      <div className="mt-12 grid items-start gap-12 lg:grid-cols-2">
        <Panel
          id="weak-topics"
          title={t('weakTitle')}
          action={
            <Link href={'/practice/mistakes'} className="link-ink">
              {tc('all')}
            </Link>
          }
        >
          {weak.length > 0 ? (
            <>
              <ul className="mt-4 border-t border-border">
                {weak.map((topic) => (
                  <li
                    key={topic.id}
                    className="flex min-h-14 items-center gap-4 border-b border-border py-3"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold">
                        {localize(topic.title, locale)}
                      </span>
                      <span className="block text-sm text-ink-soft">
                        {localize(topic.subjectTitle, locale)}
                      </span>
                    </span>
                    <span className="data text-2xl font-semibold text-error-ink">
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
            <p className="mt-4 max-w-prose text-ink-soft">{t('noWeak')}</p>
          )}
        </Panel>

        <Panel
          id="quick-practice"
          title={t('quickTitle')}
          action={
            <Link href="/practice" className="link-ink">
              {t('catalog')}
            </Link>
          }
        >
          <ul className="mt-4 border-t border-border">
            {subjects.map(({ exam, subject }) => (
              <li key={subject.id}>
                <Link href={`/practice/${exam.slug}/${subject.slug}`} className={rowLink}>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">
                      {localize(subject.title, locale)}
                    </span>
                    <span className="block text-sm text-ink-soft">
                      {localize(exam.title, locale)}
                    </span>
                  </span>
                  <ArrowRight className="size-5 shrink-0 transition-transform duration-150 group-hover:translate-x-1" />
                </Link>
              </li>
            ))}
          </ul>
          {usage.limit !== null ? (
            <WebOnly>
              <Button asChild className="mt-6">
                <Link href={PRO_HREF}>{t('unlimitedPro')}</Link>
              </Button>
            </WebOnly>
          ) : null}
        </Panel>
      </div>
    </AppShell>
  );
}
