import {
  CheckCircle2,
  Crown,
  Flame,
  Lock,
  MessageCircleQuestion,
  Send,
  Sparkles,
  TriangleAlert,
} from 'lucide-react';
import type { Metadata, Route } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { AppShell } from '@/components/app-shell';
import { Avatar } from '@/components/ui/avatar';
import { BadgeIcon } from '@/components/badge-icon';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { getCurrentUser } from '@/lib/auth/session';
import { AUTHOR_TELEGRAM_URL } from '@/lib/shared/constants';
import { getBattleHistory, getProfileOverview, getTestHistory } from '@/lib/profile/stats';
import { formatDayUz, formatNumber, tashkentDateKey } from '@/lib/shared/format';
import { localize } from '@/lib/shared/localized';
import { cn } from '@/lib/utils';
import { ActivityHeatmap } from './_components/activity-heatmap';
import { HistoryTabs } from './_components/history-tabs';
import { SubjectAccuracyChart } from './_components/subject-accuracy-chart';

export const metadata: Metadata = { title: 'Profil va statistika' };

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
      className={cn('min-w-0 rounded-card border border-border bg-card p-5 sm:p-6', className)}
    >
      <h2 className="text-lg font-extrabold">{title}</h2>
      {description ? <p className="mt-0.5 text-sm text-muted-foreground">{description}</p> : null}
      <div className="mt-5">{children}</div>
    </section>
  );
}

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect('/login?next=/profile' as Route);

  const [overview, tests, battles] = await Promise.all([
    getProfileOverview(user),
    getTestHistory(user.id, undefined),
    getBattleHistory(user.id, undefined),
  ]);
  const locale = user.language;
  const { totals } = overview;
  const me = overview.user;
  const name = [me.firstName, me.lastName].filter(Boolean).join(' ');
  const earned = overview.badges.filter((badge) => badge.awardedAt).length;

  const tiles = [
    { label: 'Yechilgan savollar', value: formatNumber(totals.answered) },
    {
      label: 'Aniqlik',
      value: totals.answered > 0 ? `${percent(totals.correct, totals.answered)}%` : '—',
    },
    { label: 'Yakunlangan testlar', value: formatNumber(totals.testsFinished) },
    {
      label: 'Battlelar',
      value: formatNumber(totals.battlesPlayed),
      hint: totals.battleWins > 0 ? `${totals.battleWins} ta gʻalaba` : undefined,
    },
  ];

  return (
    <AppShell>
      <h1 className="sr-only">Profil va statistika</h1>

      {/* Identity and progression */}
      <section className="rounded-card border border-border bg-card p-5 sm:p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <Avatar name={name} src={me.photoUrl} size="xl" pro={me.isPro} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-2xl font-extrabold">{name}</p>
              {me.isPro ? (
                <Badge variant="pro">
                  <Crown aria-hidden="true" />
                  PRO
                </Badge>
              ) : null}
            </div>
            <p className="text-sm text-muted-foreground">
              {me.username ? `@${me.username} · ` : ''}
              {formatDayUz(me.memberSince)}dan beri biz bilan
            </p>
            {me.isPro && me.proUntil ? (
              <p className="mt-1 text-sm font-semibold">PRO {formatDayUz(me.proUntil)}gacha faol</p>
            ) : null}
          </div>
          {!me.isPro ? (
            <Button asChild variant="pro" className="self-start sm:self-center">
              <Link href={'/pro' as Route}>PRO olish</Link>
            </Button>
          ) : null}
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-[1fr_auto_auto] sm:items-end">
          <div>
            <div className="mb-2 flex items-baseline justify-between gap-3">
              <p className="flex items-center gap-1.5 font-extrabold">
                <Sparkles className="size-4 text-primary" aria-hidden="true" />
                {me.level}-daraja
              </p>
              <p className="text-sm text-muted-foreground tabular-nums">
                {formatNumber(me.levelCurrent)} / {formatNumber(me.levelNeeded)} XP
              </p>
            </div>
            <Progress
              value={me.levelCurrent}
              max={me.levelNeeded}
              aria-label={`${me.level + 1}-darajagacha progress`}
            />
          </div>
          <div className="flex items-center gap-3 rounded-field bg-warning-soft px-4 py-2.5 text-warning-ink">
            <Flame className="size-6" aria-hidden="true" />
            <div>
              <p className="text-lg leading-tight font-extrabold tabular-nums">{me.streak} kun</p>
              <p className="text-xs font-semibold">seriya</p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-field bg-muted px-4 py-2.5">
            <div>
              <p className="text-lg leading-tight font-extrabold tabular-nums">
                {me.longestStreak} kun
              </p>
              <p className="text-xs font-semibold text-muted-foreground">eng uzun seriya</p>
            </div>
          </div>
        </div>
      </section>

      <dl className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map((tile) => (
          <Card key={tile.label} className="p-4">
            <dt className="text-sm font-semibold text-muted-foreground">{tile.label}</dt>
            <dd className="mt-1 text-2xl font-extrabold tabular-nums">{tile.value}</dd>
            {tile.hint ? <dd className="text-xs text-muted-foreground">{tile.hint}</dd> : null}
          </Card>
        ))}
      </dl>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Section
          title="Fanlar boʻyicha aniqlik"
          description="Barcha javoblaringizdagi toʻgʻri ulush"
        >
          {overview.subjects.length > 0 ? (
            <SubjectAccuracyChart
              rows={overview.subjects.map((subject) => ({
                name: localize(subject.title, locale),
                percent: percent(subject.correct, subject.total),
                correct: subject.correct,
                total: subject.total,
              }))}
            />
          ) : (
            <p className="text-sm text-muted-foreground">
              Birinchi testdan keyin bu yerda grafik paydo boʻladi.
            </p>
          )}
        </Section>

        <Section title="Faollik" description="Har kuni yechilgan savollar soni">
          <ActivityHeatmap days={overview.activity} todayKey={tashkentDateKey()} />
        </Section>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <Section title="Kuchli mavzular" description="Aniqlik 70% va undan yuqori">
          {overview.strongTopics.length > 0 ? (
            <ul className="flex flex-col gap-3">
              {overview.strongTopics.map((topic) => (
                <li key={topic.id} className="flex items-center gap-3">
                  <CheckCircle2 className="size-5 shrink-0 text-success" aria-hidden="true" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold">
                      {localize(topic.title, locale)}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {localize(topic.subjectTitle, locale)} · {topic.total} javob
                    </span>
                  </span>
                  <span className="font-extrabold tabular-nums">
                    {percent(topic.correct, topic.total)}%
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">
              Mavzu kuchli hisoblanishi uchun kamida 5 ta javob va 70% aniqlik kerak.
            </p>
          )}
        </Section>

        <Section title="Zaif mavzular" description="Aniqlik 70% dan past, eng yangi xatolar tepada">
          {overview.weakTopics.length > 0 ? (
            <>
              <ul className="flex flex-col gap-3">
                {overview.weakTopics.map((topic) => (
                  <li key={topic.id} className="flex items-center gap-3">
                    <TriangleAlert className="size-5 shrink-0 text-warning" aria-hidden="true" />
                    <span className="min-w-0 flex-1">
                      <Link
                        href={`/practice/${topic.examSlug}/${topic.subjectSlug}` as Route}
                        className="block truncate font-bold hover:underline"
                      >
                        {localize(topic.title, locale)}
                      </Link>
                      <span className="block text-xs text-muted-foreground">
                        {localize(topic.subjectTitle, locale)} · {topic.total} javob
                      </span>
                    </span>
                    <span className="font-extrabold tabular-nums">
                      {percent(topic.correct, topic.total)}%
                    </span>
                  </li>
                ))}
              </ul>
              <Button asChild variant="secondary" fullWidth className="mt-5">
                <Link href={'/practice/mistakes' as Route}>Xatolar ustida ishlash</Link>
              </Button>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">
              Zaif mavzular yoʻq. Ajoyib! Yangi mavzularni sinab koʻring.
            </p>
          )}
        </Section>
      </div>

      <Section
        title="Nishonlar"
        description={`${earned} / ${overview.badges.length} ta olingan`}
        className="mt-4"
      >
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {overview.badges.map((badge) => {
            const owned = badge.awardedAt !== null;
            return (
              <li
                key={badge.code}
                className={cn(
                  'flex flex-col items-center gap-2 rounded-card border p-4 text-center',
                  owned ? 'border-primary/30 bg-primary-soft/40' : 'border-dashed border-border',
                )}
              >
                <span className="relative">
                  <BadgeIcon code={badge.code} owned={owned} />
                  {!owned ? (
                    <Lock className="absolute -right-1 -bottom-1 size-5 rounded-full bg-card p-0.5 text-muted-foreground" />
                  ) : null}
                </span>
                <span className="text-sm font-bold">{localize(badge.title, locale)}</span>
                <span className="text-xs text-muted-foreground">
                  {owned && badge.awardedAt
                    ? formatDayUz(badge.awardedAt)
                    : localize(badge.description, locale)}
                </span>
              </li>
            );
          })}
        </ul>
      </Section>

      <Section title="Tarix" className="mt-4">
        <HistoryTabs tests={tests} battles={battles} locale={locale} />
      </Section>

      <Card className="mt-4 flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
        <MessageCircleQuestion className="size-10 shrink-0 text-primary-ink" aria-hidden="true" />
        <div className="flex-1">
          <h2 className="text-lg font-extrabold">Fikr bildirish</h2>
          <p className="text-sm text-muted-foreground">
            Gʻoya bormi yoki xato topdingizmi? Muallifga Telegramda yozing.
          </p>
        </div>
        <Button asChild variant="secondary" leftIcon={<Send />}>
          <a href={AUTHOR_TELEGRAM_URL} target="_blank" rel="noopener noreferrer">
            Telegramda yozish
          </a>
        </Button>
      </Card>
    </AppShell>
  );
}
