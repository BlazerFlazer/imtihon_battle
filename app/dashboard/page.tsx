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
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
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
      <h1 className="text-2xl font-extrabold text-balance sm:text-3xl">Salom, {user.firstName}!</h1>
      <p className="mt-1 text-base text-muted-foreground">{greeting(streak)}</p>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <Card className="p-4">
          <p className="flex items-center gap-1.5 text-sm font-semibold text-muted-foreground">
            <Sparkles className="size-4 text-primary" aria-hidden="true" />
            {level.level}-daraja
          </p>
          <p className="mt-1 text-2xl font-extrabold tabular-nums">{formatNumber(user.xp)} XP</p>
          <Progress
            value={level.current}
            max={level.needed}
            className="mt-3 h-2"
            aria-label={`${level.level + 1}-darajagacha ${level.needed - level.current} XP qoldi`}
          />
          <Link
            href={'/leaderboard' as Route}
            className="mt-2 flex items-center gap-1 text-xs font-bold text-primary-ink hover:underline"
          >
            <Trophy className="size-3.5" aria-hidden="true" />
            {places.week
              ? `Haftalik reytingda ${places.week.rank}-oʻrin`
              : 'Haftalik reytingga chiqing'}
          </Link>
        </Card>
        <Card className="p-4">
          <p className="flex items-center gap-1.5 text-sm font-semibold text-muted-foreground">
            <Flame className="size-4 text-warning" aria-hidden="true" />
            Seriya
          </p>
          <p className="mt-1 text-2xl font-extrabold tabular-nums">{streak} kun</p>
          {atRisk ? (
            <p className="mt-2 text-xs font-bold text-warning-ink">
              Bugun hali mashq qilmadingiz: seriya yarim tunda uziladi.
            </p>
          ) : (
            <p className="mt-2 text-xs text-muted-foreground">
              Eng uzuni: {user.longestStreak} kun
            </p>
          )}
        </Card>
        <Card className="p-4">
          <p className="flex items-center gap-1.5 text-sm font-semibold text-muted-foreground">
            <Zap className="size-4 text-primary" aria-hidden="true" />
            Bugungi savollar
          </p>
          {usage.limit === null ? (
            <>
              <p className="mt-1 text-2xl font-extrabold">Cheksiz</p>
              <p className="mt-2 text-xs text-muted-foreground">
                PRO · bugun {usage.used} ta yechildi
              </p>
            </>
          ) : (
            <>
              <p className="mt-1 text-2xl font-extrabold tabular-nums">
                {usage.remaining} / {usage.limit}
                <span className="ml-1.5 text-sm font-semibold text-muted-foreground">qoldi</span>
              </p>
              <Progress
                value={usage.remaining ?? 0}
                max={usage.limit}
                tone={usage.remaining === 0 ? 'warning' : 'success'}
                className="mt-3 h-2"
                aria-label="Bugun qolgan bepul savollar"
              />
            </>
          )}
        </Card>
      </div>

      {resumable ? (
        <section className="mt-4 flex flex-col gap-4 rounded-card border-2 border-primary/30 bg-primary-soft/40 p-5 sm:flex-row sm:items-center">
          <PlayCircle
            className="hidden size-10 shrink-0 text-primary sm:block"
            aria-hidden="true"
          />
          <div className="min-w-0 flex-1">
            <h2 className="font-extrabold">Toʻxtagan joydan davom eting</h2>
            <p className="truncate text-sm text-muted-foreground">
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

      <section className="mt-4 flex flex-col gap-4 overflow-hidden rounded-card bg-gradient-primary p-5 text-primary-foreground shadow-(--elev-primary) sm:flex-row sm:items-center">
        <Swords className="hidden size-12 shrink-0 sm:block" aria-hidden="true" />
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-extrabold">Doʻstlar bilan jonli battle</h2>
          <p className="text-sm opacity-90">
            Xona oching, kodni yuboring va kim tezroq ekanini aniqlang. Kunlik limit sarflanmaydi.
          </p>
        </div>
        <div className="flex flex-col gap-2 min-[400px]:flex-row">
          <Button asChild variant="outline" leftIcon={<Swords />} className="border-transparent">
            <Link href={'/battle' as Route}>Battle boshlash</Link>
          </Button>
          <Button
            asChild
            variant="ghost"
            leftIcon={<LogIn />}
            className="text-primary-foreground hover:text-foreground"
          >
            <Link href={'/battle#join' as Route}>Kod bilan</Link>
          </Button>
        </div>
      </section>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <section className="rounded-card border border-border bg-card p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-extrabold">Zaif mavzular</h2>
            <Link
              href={'/practice/mistakes' as Route}
              className="text-sm font-bold text-primary-ink hover:underline"
            >
              Barchasi
            </Link>
          </div>
          {weak.length > 0 ? (
            <>
              <ul className="mt-4 flex flex-col gap-3">
                {weak.map((topic) => (
                  <li key={topic.id} className="flex items-center gap-3">
                    <TriangleAlert className="size-5 shrink-0 text-warning" aria-hidden="true" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-bold">
                        {localize(topic.title, locale)}
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        {localize(topic.subjectTitle, locale)}
                      </span>
                    </span>
                    <span className="font-extrabold tabular-nums">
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
            <p className="mt-3 text-sm text-muted-foreground">
              Hozircha zaif mavzular yoʻq. Testlarni yechishda davom eting — tizim xatolaringizni
              kuzatib boradi.
            </p>
          )}
        </section>

        <section className="rounded-card border border-border bg-card p-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-extrabold">Tezkor mashq</h2>
            <Link href="/practice" className="text-sm font-bold text-primary-ink hover:underline">
              Katalog
            </Link>
          </div>
          <ul className="mt-4 grid grid-cols-2 gap-2">
            {subjects.map(({ exam, subject }) => (
              <li key={subject.id}>
                <Link
                  href={`/practice/${exam.slug}/${subject.slug}` as Route}
                  className={cn(
                    'flex min-h-14 items-center gap-3 rounded-field border border-border px-3 transition-colors hover:border-primary/50 hover:bg-muted/50',
                    'focus-visible:outline-3 focus-visible:outline-ring focus-visible:outline-solid',
                  )}
                >
                  <SubjectIcon name={subject.icon} className="size-5 shrink-0 text-primary" />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-bold">
                      {localize(subject.title, locale)}
                    </span>
                    <span className="block text-xs text-muted-foreground">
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
        </section>
      </div>
    </AppShell>
  );
}
