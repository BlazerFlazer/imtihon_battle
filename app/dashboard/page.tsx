import {
  ArrowRight,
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
import type { Metadata, Route } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { percent } from '@/components/practice/accuracy';
import { SubjectIcon } from '@/components/practice/subject-icon';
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
import { formatNumber } from '@/lib/shared/format';
import { localize } from '@/lib/shared/localized';
import { currentStreak, levelProgress, streakAtRisk } from '@/lib/shared/progression';
import { cn } from '@/lib/utils';

export const metadata: Metadata = { title: 'Bosh sahifa' };

function greeting(streak: number): string {
  if (streak >= 7) return `${streak} kunlik seriya! Shu ruhda davom eting.`;
  if (streak > 0) return 'Bugun ham bir oz mashq qilsangiz, seriya davom etadi.';
  return 'Bugungi kunni bitta test bilan boshlang.';
}

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login?next=/dashboard' as Route);

  const [usage, resumable, weak, catalog, places] = await Promise.all([
    getDailyUsage(user),
    getResumableAttempt(user.id),
    getWeakTopics(user.id, 3),
    getCatalog(),
    getMyPlaces(user),
  ]);
  const streak = currentStreak(user.streak, user.lastActiveDate);
  const atRisk = streakAtRisk(user.streak, user.lastActiveDate);
  const locale = user.language;
  const level = levelProgress(user.xp);
  const subjects = catalog.flatMap((exam) => exam.subjects.map((subject) => ({ exam, subject })));

  return (
    <AppShell>
      <PageHeader
        title={
          <>
            Salom, <span className="mark-marker">{user.firstName}</span>!
          </>
        }
        note={greeting(streak)}
      />

      <ScoreSheet
        label="Bugungi holat"
        className="mt-6"
        items={[
          {
            icon: <Sparkles aria-hidden="true" />,
            label: `${level.level}-daraja`,
            value: `${formatNumber(user.xp)} XP`,
            footer: (
              <>
                <Progress
                  value={level.current}
                  max={level.needed}
                  className="h-2"
                  aria-label={`${level.level + 1}-darajagacha ${level.needed - level.current} XP qoldi`}
                />
                <Link
                  href={'/leaderboard' as Route}
                  className="mt-2 inline-flex items-center gap-1 link-ink text-xs"
                >
                  <Trophy className="size-3.5" aria-hidden="true" />
                  {places.week
                    ? `Haftalik reytingda ${places.week.rank}-oʻrin`
                    : 'Haftalik reytingga chiqing'}
                </Link>
              </>
            ),
          },
          {
            icon: <Flame aria-hidden="true" />,
            label: 'Seriya',
            value: `${streak} kun`,
            footer: atRisk ? (
              <span className="font-bold text-warning-ink">
                Bugun hali mashq qilmadingiz: seriya yarim tunda uziladi.
              </span>
            ) : (
              <span className="text-ink-soft">Eng uzuni: {user.longestStreak} kun</span>
            ),
          },
          usage.limit === null
            ? {
                icon: <Zap aria-hidden="true" />,
                label: 'Bugungi savollar',
                value: 'Cheksiz',
                footer: <span className="text-ink-soft">PRO · bugun {usage.used} ta yechildi</span>,
              }
            : {
                icon: <Zap aria-hidden="true" />,
                label: 'Bugungi savollar',
                value: (
                  <>
                    {usage.remaining} / {usage.limit}
                    <span className="ml-1.5 font-sans text-sm font-semibold text-ink-soft">
                      qoldi
                    </span>
                  </>
                ),
                footer: (
                  <Progress
                    value={usage.remaining ?? 0}
                    max={usage.limit}
                    tone={usage.remaining === 0 ? 'warning' : 'success'}
                    className="h-2"
                    aria-label="Bugun qolgan bepul savollar"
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
            <h2 className="text-base">Toʻxtagan joydan davom eting</h2>
            <p className="truncate text-sm text-ink-soft">
              {resumable.mode === 'MISTAKES'
                ? 'Xatolar ustida ishlash'
                : `${localize(resumable.topicTitle, locale)} · ${localize(resumable.subjectTitle, locale)}`}{' '}
              · {resumable.answeredCount}/{resumable.total} savol
            </p>
            <Progress
              value={resumable.answeredCount}
              max={resumable.total}
              className="mt-2 h-2 max-w-72"
              aria-label="Test progressi"
            />
          </div>
          <Button asChild rightIcon={<ArrowRight />}>
            <Link href={`/practice/test/${resumable.id}` as Route}>Davom etish</Link>
          </Button>
        </section>
      ) : null}

      {/* Battles always sit on the thermal background, as on the landing. */}
      <section className="mt-5 flex flex-col gap-4 overflow-hidden rounded-card border-2 border-edge bg-thermal p-5 text-foreground shadow-(--elev-sticker) sm:flex-row sm:items-center">
        <Swords className="hidden size-12 shrink-0 sm:block" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <h2 className="text-lg">Doʻstlar bilan jonli battle</h2>
          <p className="text-sm font-medium">
            Xona oching, kodni yuboring va kim tezroq ekanini aniqlang. Kunlik limit sarflanmaydi.
          </p>
        </div>
        <div className="flex flex-col gap-2 min-[400px]:flex-row">
          <Button asChild leftIcon={<Swords />}>
            <Link href={'/battle' as Route}>Battle boshlash</Link>
          </Button>
          <Button asChild variant="secondary" leftIcon={<LogIn />}>
            <Link href={'/battle#join' as Route}>Kod bilan</Link>
          </Button>
        </div>
      </section>

      <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
        <Panel
          id="weak-topics"
          title="Zaif mavzular"
          tilt="left"
          action={
            <Link href={'/practice/mistakes' as Route} className="link-ink">
              Barchasi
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
                <Link href={'/practice/mistakes' as Route}>Xatolar ustida ishlash</Link>
              </Button>
            </>
          ) : (
            <p className="mt-3 text-sm text-ink-soft">
              Hozircha zaif mavzular yoʻq. Testlarni yechishda davom eting — tizim xatolaringizni
              kuzatib boradi.
            </p>
          )}
        </Panel>

        <Panel
          id="quick-practice"
          title="Tezkor mashq"
          tilt="right"
          className="bg-grid"
          action={
            <Link href="/practice" className="link-ink">
              Katalog
            </Link>
          }
        >
          <ul className="mt-4 grid grid-cols-2 gap-2">
            {subjects.map(({ exam, subject }) => (
              <li key={subject.id}>
                <Link
                  href={`/practice/${exam.slug}/${subject.slug}` as Route}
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
            <Button asChild variant="pro" fullWidth className="mt-5">
              <Link href={PRO_HREF}>Cheksiz savollar — PRO</Link>
            </Button>
          ) : null}
        </Panel>
      </div>
    </AppShell>
  );
}
