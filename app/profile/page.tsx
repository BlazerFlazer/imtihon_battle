import {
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
import { InkCheck } from '@/components/ink/marks';
import { ruledRow } from '@/components/paper/panel';
import { ScoreSheet } from '@/components/paper/score-sheet';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { getCurrentUser } from '@/lib/auth/session';
import { AUTHOR_TELEGRAM_URL, AUTHOR_TELEGRAM_USERNAME } from '@/lib/shared/constants';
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
      className={cn(
        'min-w-0 rounded-card border border-border bg-card p-5 shadow-md sm:p-6',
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

      {/* Identity and progression: a student's record book with a taped-in photo. */}
      <section className="relative overflow-hidden rounded-card border-2 border-edge bg-card shadow-(--elev-sticker)">
        <p
          aria-hidden="true"
          className="border-b-2 border-dashed border-border bg-paper-2 bg-dots px-5 py-2 font-hand text-lg leading-none text-ink-soft sm:px-6"
        >
          reyting daftarchasi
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
                {formatDayUz(me.memberSince)}dan beri biz bilan
              </p>
              {me.isPro && me.proUntil ? (
                <p className="mt-1 text-sm font-semibold">
                  PRO {formatDayUz(me.proUntil)}gacha faol
                </p>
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
                <p className="flex items-center gap-1.5 font-display">
                  <Sparkles className="size-4 text-primary-ink" aria-hidden="true" />
                  {me.level}-daraja
                </p>
                <p className="text-sm text-ink-soft tabular-nums">
                  {formatNumber(me.levelCurrent)} / {formatNumber(me.levelNeeded)} XP
                </p>
              </div>
              <Progress
                value={me.levelCurrent}
                max={me.levelNeeded}
                aria-label={`${me.level + 1}-darajagacha progress`}
              />
            </div>
            {/* Streaks as two stamps. */}
            <div className="flex -rotate-2 items-center gap-3 rounded-[6px] border-2 border-warning-ink/60 bg-warning-soft px-4 py-2.5 text-warning-ink">
              <Flame className="size-6" aria-hidden="true" />
              <div>
                <p className="font-display text-lg leading-tight tabular-nums">{me.streak} kun</p>
                <p className="font-hand text-base leading-none">seriya</p>
              </div>
            </div>
            <div className="flex rotate-1 items-center gap-3 rounded-[6px] border-2 border-dashed border-border-strong/50 px-4 py-2.5">
              <div>
                <p className="font-display text-lg leading-tight tabular-nums">
                  {me.longestStreak} kun
                </p>
                <p className="font-hand text-base leading-none text-ink-soft">eng uzun seriya</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <ScoreSheet
        label="Umumiy natijalar"
        dense
        className="mt-5"
        items={tiles.map((tile) => ({
          label: tile.label.toLowerCase(),
          value: tile.value,
          footer: tile.hint ? <span className="text-ink-soft">{tile.hint}</span> : undefined,
        }))}
      />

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
            <p className="text-sm text-ink-soft">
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
            <ul className="flex flex-col">
              {overview.strongTopics.map((topic) => (
                <li key={topic.id} className={cn('flex items-center gap-3 py-2.5', ruledRow)}>
                  <InkCheck animate={false} className="size-6 shrink-0 text-success-ink" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-bold">
                      {localize(topic.title, locale)}
                    </span>
                    <span className="block text-xs text-ink-soft">
                      {localize(topic.subjectTitle, locale)} · {topic.total} javob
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
              Mavzu kuchli hisoblanishi uchun kamida 5 ta javob va 70% aniqlik kerak.
            </p>
          )}
        </Section>

        <Section title="Zaif mavzular" description="Aniqlik 70% dan past, eng yangi xatolar tepada">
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
                        href={`/practice/${topic.examSlug}/${topic.subjectSlug}` as Route}
                        className="block truncate font-bold underline-offset-4 hover:underline focus-visible:outline-3 focus-visible:outline-ring focus-visible:outline-solid"
                      >
                        {localize(topic.title, locale)}
                      </Link>
                      <span className="block text-xs text-ink-soft">
                        {localize(topic.subjectTitle, locale)} · {topic.total} javob
                      </span>
                    </span>
                    <span className="font-hand text-2xl leading-none text-error-ink tabular-nums">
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
            <p className="text-sm text-ink-soft">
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
              <li key={badge.code} className="flex flex-col items-center gap-2 p-2 text-center">
                {/* Earned badges are stamped on halftone; the rest are dashed outlines. */}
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
                      className="absolute inset-1 rounded-full bg-halftone text-primary/25"
                    />
                  ) : null}
                  <span className="relative">
                    <BadgeIcon code={badge.code} owned={owned} />
                  </span>
                  {!owned ? (
                    <Lock className="absolute -right-0.5 -bottom-0.5 size-6 rounded-full border-2 border-border-strong/40 bg-card p-0.5 text-ink-soft" />
                  ) : null}
                </span>
                <span className="text-sm font-bold">{localize(badge.title, locale)}</span>
                <span
                  className={cn(
                    'text-xs',
                    owned ? 'font-hand text-base leading-none text-primary-ink' : 'text-ink-soft',
                  )}
                >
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

      <Card
        variant="sticker"
        tape
        tilt="right"
        className="mt-8 flex flex-col gap-4 bg-marker/40 p-5 sm:flex-row sm:items-center"
      >
        <MessageCircleQuestion className="size-10 shrink-0 text-primary-ink" aria-hidden="true" />
        <div className="flex-1">
          <h2 className="text-lg">Fikr bildirish</h2>
          <p className="text-sm text-ink-soft">
            Gʻoya bormi yoki xato topdingizmi? Muallifga Telegramda yozing:{' '}
            <span className="font-bold text-foreground">@{AUTHOR_TELEGRAM_USERNAME}</span>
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
