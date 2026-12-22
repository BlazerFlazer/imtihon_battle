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
import { Button } from '@/components/ui/button';
import { ClientMessages } from '@/components/client-messages';
import { GoalBar } from '@/components/goal-bar';
import { MathText } from '@/components/math-text';
import { getCurrentUser } from '@/lib/auth/session';
import { getCatalog } from '@/lib/practice/catalog';
import { getWeakTopics } from '@/lib/practice/mistakes';
import { getDailyUsage } from '@/lib/practice/usage';
import { getResumableAttempt } from '@/lib/profile/dashboard';
import { getMyPlaces } from '@/lib/progress/leaderboard';
import { PRO_HREF } from '@/lib/routes';
import { WebOnly } from '@/lib/tma/mini-app';
import { localize } from '@/lib/shared/localized';
import { getHabits } from '@/lib/progress/habits-view';
import { liveNumbers } from '@/lib/progress/live';
import { weekDays } from '@/lib/progress/week';
import { weeklyQuestion } from '@/lib/practice/weekly';
import { tashkentDateKey } from '@/lib/shared/format';
import { levelProgress, nextWeekStart } from '@/lib/shared/progression';
import { cn } from '@/lib/utils';
import { FreeLimit } from './_components/free-limit';
import { GoalBoard } from './_components/goal-board';
import { LiveBoard } from './_components/live-board';
import { OnboardingCard } from './_components/onboarding-card';
import { StreakBoard } from './_components/streak-board';
import { WeeklyQuestion } from './_components/weekly-question';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('dashboard');
  return { title: t('metaTitle') };
}

const rowLink =
  'group flex min-h-14 items-center gap-4 border-b border-border py-3 transition-colors duration-100 hover:bg-surface-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid';

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) return redirectTo('/login?next=/dashboard');

  const now = new Date();
  const [usage, resumable, weak, catalog, places, habits, week, live, weekly] = await Promise.all([
    getDailyUsage(user),
    getResumableAttempt(user.id),
    getWeakTopics(user.id, 3),
    getCatalog(),
    getMyPlaces(user),
    getHabits(user, now),
    weekDays(user.id, now),
    liveNumbers(),
    weeklyQuestion(),
  ]);
  const { streak, streakAtRisk: atRisk } = habits;
  const today = tashkentDateKey(now);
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
      <ClientMessages namespaces={['dashboard']}>
        <PageHeader title={t('hello', { name: user.firstName })} note={greeting} />

        {resumable ? (
          // The one thing to do next, when a test was left half done.
          <section
            aria-labelledby="resume-title"
            className="mt-8 flex flex-col gap-4 rounded-sm border-2 border-border-strong p-5 sm:flex-row sm:items-center sm:gap-8"
          >
            <div className="min-w-0 flex-1">
              <h2 id="resume-title" className="title text-2xl">
                {resumable.answeredCount > 0
                  ? t('resumeStopped', {
                      answered: resumable.answeredCount,
                      total: resumable.total,
                    })
                  : t('resumeTitle')}
              </h2>
              <p className="mt-1 truncate text-sm text-ink-soft">
                {resumable.mode === 'MISTAKES'
                  ? t('mistakesMode')
                  : `${localize(resumable.topicTitle, locale)}, ${localize(resumable.subjectTitle, locale)}`}
              </p>
              {/* The test as segments: done ones filled, the next one blinks softly. */}
              <div
                role="progressbar"
                aria-label={t('testProgress')}
                aria-valuemin={0}
                aria-valuemax={resumable.total}
                aria-valuenow={resumable.answeredCount}
                className="mt-3 flex max-w-md gap-1"
              >
                {Array.from({ length: resumable.total }, (_, index) => (
                  <span
                    key={index}
                    aria-hidden="true"
                    className={cn(
                      'h-3 flex-1 rounded-[2px] border',
                      index < resumable.answeredCount
                        ? 'border-border-strong bg-forest dark:bg-lime'
                        : index === resumable.answeredCount
                          ? 'resume-gap border-border-strong'
                          : 'border-border',
                    )}
                  />
                ))}
              </div>
            </div>
            <Button asChild size="lg" magnetic>
              <Link href={`/practice/test/${resumable.id}`}>{tc('continue')}</Link>
            </Button>
          </section>
        ) : null}

        {/* Habits: the streak, today's goal and the level, split by rules like a scoreboard. */}
        <section
          aria-label={t('today')}
          className="mt-8 grid border-y-2 border-border-strong md:grid-cols-3"
        >
          <div className="border-b border-border py-5 md:border-r md:border-b-0 md:pr-4">
            <StreakBoard
              streak={streak}
              longest={habits.longestStreak}
              atRisk={atRisk}
              freezeAvailable={habits.freezeAvailable}
              week={week}
            />
          </div>
          <div className="border-b border-border py-5 md:border-r md:border-b-0 md:px-4">
            <GoalBoard goal={habits.goal} today={today} />
          </div>
          <div className="flex flex-col gap-4 py-5 md:pl-4">
            <p className="text-sm text-ink-soft">{tc('levelN', { level: level.level })}</p>
            <p className="data text-3xl leading-none font-semibold whitespace-nowrap lg:text-4xl">
              <AnimatedNumber value={user.xp} suffix=" XP" />
            </p>
            <GoalBar
              value={level.current}
              max={level.needed}
              label={t('xpToNext', { next: level.level + 1, xp: level.needed - level.current })}
            />
            <p className="text-sm text-ink-soft">
              {t('xpToNext', { next: level.level + 1, xp: level.needed - level.current })}
            </p>
            {usage.limit === null ? (
              <p className="mt-auto text-sm">
                <span className="font-semibold">{t('unlimited')}.</span>{' '}
                <span className="text-ink-soft">{t('proSolved', { count: usage.used })}</span>
              </p>
            ) : null}
          </div>
          {usage.limit !== null ? (
            <div className="border-t border-border py-5 md:col-span-3">
              <FreeLimit remaining={usage.remaining ?? 0} limit={usage.limit} today={today} />
            </div>
          ) : null}
        </section>

        {habits.onboarding.doneCount < habits.onboarding.total ? (
          <OnboardingCard
            onboarding={habits.onboarding}
            exams={catalog.map((exam) => ({ id: exam.id, title: localize(exam.title, locale) }))}
          />
        ) : null}

        {/* Battles live on the forest screen, the same as on the landing. */}
        <section
          aria-labelledby="battle-title"
          className="dark forest-panel mt-8 grid gap-6 rounded-sm bg-background p-6 text-foreground sm:p-8 lg:grid-cols-12 lg:items-end"
        >
          <div className="lg:col-span-7">
            <h2 id="battle-title" className="title text-4xl sm:text-5xl">
              {t('battleTitle')}
            </h2>
            <p className="mt-3 max-w-prose text-ink-soft">{t('battleText')}</p>
            <Link href={'/leaderboard'} className="mt-3 inline-block link-ink">
              {places.week ? t('weekPlace', { rank: places.week.rank }) : t('joinWeek')}
            </Link>
          </div>
          <div className="flex flex-col gap-3 min-[420px]:flex-row lg:col-span-5 lg:justify-end">
            <Button asChild size="lg">
              <Link href={'/battle'}>{t('startBattle')}</Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href={'/battle#join'}>{t('withCode')}</Link>
            </Button>
          </div>
          <LiveBoard
            initial={live}
            weekEndsAt={nextWeekStart(now).toISOString()}
            serverNow={now.toISOString()}
          />
        </section>

        {weekly ? (
          <WeeklyQuestion
            percent={weekly.percent}
            meta={`${localize(weekly.topicTitle, locale)}, ${localize(weekly.subjectTitle, locale)}`}
            based={t('wqBased', { total: weekly.total })}
          >
            <MathText text={localize(weekly.text, locale)} />
          </WeeklyQuestion>
        ) : null}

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
      </ClientMessages>
    </AppShell>
  );
}
