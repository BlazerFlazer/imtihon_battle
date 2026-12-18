import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { ScoreSheet, type ScoreItem } from '@/components/paper/score-sheet';
import { db } from '@/lib/db';
import type { Locale } from '@/lib/shared/constants';
import { formatNumber, tashkentDateKey } from '@/lib/shared/format';
import { dateKeyToDate, shiftDateKey } from '@/lib/shared/progression';
import { RegistrationsChart, type RegistrationRow } from './_components/registrations-chart';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('admin.home');
  return { title: t('metaTitle') };
}
export const dynamic = 'force-dynamic';

const ONLINE_WINDOW_MS = 5 * 60_000;
const CHART_DAYS = 30;

/** One cell of the scoreboard: a label and the number in mono. */
function stat(label: string, value: number, locale: Locale): ScoreItem {
  return {
    label,
    value: formatNumber(value, locale),
  };
}

export default async function AdminDashboard() {
  const now = new Date();
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations('admin.home');
  const todayKey = tashkentDateKey(now);
  const since = dateKeyToDate(shiftDateKey(todayKey, -(CHART_DAYS - 1)));
  const [
    total,
    activeToday,
    activeWeek,
    online,
    practiceAnswers,
    battleAnswers,
    battles,
    pro,
    registrations,
  ] = await Promise.all([
    db.user.count(),
    db.user.count({ where: { lastActiveDate: dateKeyToDate(todayKey) } }),
    db.user.count({
      where: { lastActiveDate: { gte: dateKeyToDate(shiftDateKey(todayKey, -6)) } },
    }),
    db.user.count({ where: { lastSeenAt: { gte: new Date(now.getTime() - ONLINE_WINDOW_MS) } } }),
    db.answer.count(),
    db.battleAnswer.count(),
    db.battle.count({ where: { status: 'FINISHED' } }),
    db.user.count({ where: { proUntil: { gt: now } } }),
    db.$queryRaw<{ day: string; count: number }[]>`
      SELECT to_char(("createdAt" AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Tashkent', 'YYYY-MM-DD') AS "day",
             count(*)::int AS "count"
      FROM "User"
      WHERE "createdAt" >= ${since}::timestamp - interval '5 hours'
      GROUP BY 1`,
  ]);

  const byDay = new Map(registrations.map((row) => [row.day, row.count]));
  const rows: RegistrationRow[] = Array.from({ length: CHART_DAYS }, (_, index) => {
    const day = shiftDateKey(todayKey, index - (CHART_DAYS - 1));
    return { day, label: `${day.slice(8)}.${day.slice(5, 7)}`, count: byDay.get(day) ?? 0 };
  });
  const lastMonth = rows.reduce((sum, row) => sum + row.count, 0);

  return (
    <>
      <h1 className="title text-[2.5rem] text-balance sm:text-4xl">{t('metaTitle')}</h1>
      <ScoreSheet
        className="mt-8"
        label={t('kpis')}
        dense
        items={[
          stat(t('total'), total, locale),
          stat(t('today'), activeToday, locale),
          stat(t('week'), activeWeek, locale),
          stat(t('online'), online, locale),
          stat(t('answered'), practiceAnswers + battleAnswers, locale),
          stat(t('battles'), battles, locale),
          stat(t('pro'), pro, locale),
          stat(t('signups', { days: CHART_DAYS }), lastMonth, locale),
        ]}
      />
      <section className="mt-12 border-t-2 border-border-strong pt-4">
        <h2 className="title text-2xl">{t('chartTitle')}</h2>
        <p className="mt-1 text-ink-soft">{t('chartNote', { days: CHART_DAYS })}</p>
        <div className="mt-4">
          <RegistrationsChart rows={rows} />
        </div>
      </section>
    </>
  );
}
