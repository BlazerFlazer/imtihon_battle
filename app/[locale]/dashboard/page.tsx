import {
  Flame,
  LogIn,
  PlayCircle,
  Sparkles,
  Swords,
  Target,
  TriangleAlert,
  Trophy,
  Zap,
} from 'lucide-react';
import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { redirectTo } from '@/lib/i18n/server';
import { percent } from '@/components/practice/accuracy';
import { SubjectIcon } from '@/components/practice/subject-icon';
import { AnimatedNumber } from '@/components/ui/animated-number';
import { GooeyFab } from '@/components/motion/gooey-fab';
import { MoreArrow } from '@/components/motion/more-arrow';
import { RevealText } from '@/components/motion/reveal-text';
import { AppShell } from '@/components/app-shell';
import { PageHeader } from '@/components/paper/page-header';
import { Panel, ruledRow } from '@/components/paper/panel';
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
import { cn } from '@/lib/utils';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('dashboard');
  return { title: t('metaTitle') };
}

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
  const streak = currentStreak(user.streak, user.lastActiveDate);
  const atRisk = streakAtRisk(user.streak, user.lastActiveDate);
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
      <PageHeader
        title={<RevealText text={t.raw('hello') as string} values={{ name: user.firstName }} />}
        note={<RevealText text={greeting} delay={120} step={30} />}
      />

      <ScoreSheet
        label={t('today')}
        className="mt-6"
        items={[
          {
            icon: <Sparkles aria-hidden="true" />,
            label: tc('levelN', { level: level.level }),
            value: <AnimatedNumber value={user.xp} suffix=" XP" />,
            footer: (
              <>
                <Progress
                  value={level.current}
                  max={level.needed}
                  className="h-2"
                  aria-label={t('xpToNext', {
                    next: level.level + 1,
                    xp: level.needed - level.current,
                  })}
                />
                <Link
                  href={'/leaderboard'}
                  className="mt-2 inline-flex items-center gap-1 link-ink text-xs"
                >
                  <Trophy className="size-3.5" aria-hidden="true" />
                  {places.week ? t('weekPlace', { rank: places.week.rank }) : t('joinWeek')}
                </Link>
              </>
            ),
          },
          {
            icon: <Flame aria-hidden="true" />,
            label: t('streak'),
            value: tc('days', { count: streak }),
            footer: atRisk ? (
              <span className="font-bold text-warning-ink">{t('streakRisk')}</span>
            ) : (
              <span className="text-ink-soft">
                {t('longest', { days: tc('days', { count: user.longestStreak }) })}
              </span>
            ),
          },
          usage.limit === null
            ? {
                icon: <Zap aria-hidden="true" />,
                label: t('todayQuestions'),
                value: t('unlimited'),
                footer: (
                  <span className="text-ink-soft">{t('proSolved', { count: usage.used })}</span>
                ),
              }
            : {
                icon: <Zap aria-hidden="true" />,
                label: t('todayQuestions'),
                value: (
                  <>
                    {usage.remaining} / {usage.limit}
                    <span className="ml-1.5 font-sans text-sm font-semibold text-ink-soft">
                      {t('left')}
                    </span>
                  </>
                ),
                footer: (
                  <Progress
                    value={usage.remaining ?? 0}
                    max={usage.limit}
                    tone={usage.remaining === 0 ? 'warning' : 'success'}
                    className="h-2"
                    aria-label={t('freeLeft')}
                  />
                ),
              },
        ]}
      />

      {resumable ? (
        // A bookmark left in an unfinished test: a pen-blue strip on the paper.
        <section className="mt-5 flex flex-col gap-4 rounded-card border-2 border-l-8 border-ring bg-card p-5 sm:flex-row sm:items-center">
          <PlayCircle
            className="hidden size-10 shrink-0 text-primary-ink sm:block"
            aria-hidden="true"
          />
          <div className="min-w-0 flex-1">
            <h2 className="text-base">{t('resumeTitle')}</h2>
            <p className="truncate text-sm text-ink-soft">
              {resumable.mode === 'MISTAKES'
                ? t('mistakesMode')
                : `${localize(resumable.topicTitle, locale)} · ${localize(resumable.subjectTitle, locale)}`}{' '}
              · {t('answeredOf', { answered: resumable.answeredCount, total: resumable.total })}
            </p>
            <Progress
              value={resumable.answeredCount}
              max={resumable.total}
              className="mt-2 h-2 max-w-72"
              aria-label={t('testProgress')}
            />
          </div>
          <Button asChild rightIcon={<MoreArrow />}>
            <Link href={`/practice/test/${resumable.id}`}>{tc('continue')}</Link>
          </Button>
        </section>
      ) : null}

      {/* Battles always sit on the thermal background, as on the landing. */}
      <GooeyFab
        label={t('quickActions')}
        actions={[
          { href: '/battle', label: t('startBattle'), icon: 'swords' },
          { href: '/battle#join', label: t('withCode'), icon: 'login' },
          { href: '/practice', label: t('quickTitle'), icon: 'zap' },
        ]}
      />

      <section className="bg-thermal mt-5 flex flex-col gap-4 overflow-hidden rounded-card border-2 border-edge p-5 text-foreground shadow-(--elev-sticker) sm:flex-row sm:items-center">
        <Swords className="hidden size-12 shrink-0 sm:block" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <h2 className="text-lg">{t('battleTitle')}</h2>
          <p className="text-sm font-medium">{t('battleText')}</p>
        </div>
        <div className="flex flex-col gap-2 min-[400px]:flex-row">
          <Button asChild leftIcon={<Swords />}>
            <Link href={'/battle'}>{t('startBattle')}</Link>
          </Button>
          <Button asChild variant="secondary" leftIcon={<LogIn />}>
            <Link href={'/battle#join'}>{t('withCode')}</Link>
          </Button>
        </div>
      </section>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
        <Panel
          id="weak-topics"
          title={t('weakTitle')}
          tilt="left"
          action={
            <Link href={'/practice/mistakes'} className="inline-flex items-center gap-1 link-ink">
              {tc('all')}
              <MoreArrow />
            </Link>
          }
        >
          {weak.length > 0 ? (
            <>
              <ul className="mt-3 flex flex-col">
                {weak.map((topic) => (
                  <li key={topic.id} className={cn('flex items-center gap-3 py-3', ruledRow)}>
                    <TriangleAlert
                      className="size-5 shrink-0 text-warning-ink"
                      aria-hidden="true"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-bold">
                        {localize(topic.title, locale)}
                      </span>
                      <span className="block text-xs text-ink-soft">
                        {localize(topic.subjectTitle, locale)}
                      </span>
                    </span>
                    {/* The grade, marked in red pen. */}
                    <span className="font-hand text-2xl leading-none text-error-ink tabular-nums">
                      {percent(topic.correct, topic.total)}%
                    </span>
                  </li>
                ))}
              </ul>
              <Button asChild variant="secondary" fullWidth leftIcon={<Target />} className="mt-5">
                <Link href={'/practice/mistakes'}>{t('fixMistakes')}</Link>
              </Button>
            </>
          ) : (
            <p className="mt-3 text-sm text-ink-soft">{t('noWeak')}</p>
          )}
        </Panel>

        <Panel
          id="quick-practice"
          title={t('quickTitle')}
          tilt="right"
          className="bg-grid"
          action={
            <Link href="/practice" className="inline-flex items-center gap-1 link-ink">
              {t('catalog')}
              <MoreArrow />
            </Link>
          }
        >
          <ul className="mt-4 grid grid-cols-2 gap-2">
            {subjects.map(({ exam, subject }) => (
              <li key={subject.id}>
                <Link
                  href={`/practice/${exam.slug}/${subject.slug}`}
                  className={cn(
                    'flex min-h-14 items-center gap-3 rounded-[6px] border-[1.5px] border-border-strong/50 bg-card px-3 transition-[border-color,box-shadow,transform] hover:-translate-y-0.5 hover:border-edge hover:shadow-[2px_2px_0_var(--edge)]',
                    'focus-visible:outline-3 focus-visible:outline-ring focus-visible:outline-solid',
                  )}
                >
                  <SubjectIcon name={subject.icon} className="size-5 shrink-0 text-primary-ink" />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-bold">
                      {localize(subject.title, locale)}
                    </span>
                    <span className="block text-xs text-ink-soft">
                      {localize(exam.title, locale)}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          {usage.limit !== null ? (
            <WebOnly>
              <Button asChild variant="pro" fullWidth className="mt-5">
                <Link href={PRO_HREF}>{t('unlimitedPro')}</Link>
              </Button>
            </WebOnly>
          ) : null}
        </Panel>
      </div>
    </AppShell>
  );
}
