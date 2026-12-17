import {
  Activity,
  CalendarCheck,
  CircleDot,
  Crown,
  FileCheck2,
  Swords,
  Users,
  type LucideIcon,
} from 'lucide-react';
import type { Metadata } from 'next';
import { ScoreSheet, type ScoreItem } from '@/components/paper/score-sheet';
import { db } from '@/lib/db';
import { formatNumber, tashkentDateKey } from '@/lib/shared/format';
import { dateKeyToDate, shiftDateKey } from '@/lib/shared/progression';
import { RegistrationsChart, type RegistrationRow } from './_components/registrations-chart';

export const metadata: Metadata = { title: 'Dashboard' };
export const dynamic = 'force-dynamic';

const ONLINE_WINDOW_MS = 5 * 60_000;
const CHART_DAYS = 30;

/** One cell of the score box: an icon, a handwritten label and the number in pen. */
function stat(Icon: LucideIcon, label: string, value: number): ScoreItem {
  return {
    icon: <Icon aria-hidden="true" />,
    label,
    value: formatNumber(value),
  };
}

export default async function AdminDashboard() {
  const now = new Date();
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
      <h1 className="text-2xl sm:text-[1.75rem]">Dashboard</h1>
      <ScoreSheet
        className="mt-6 shadow-none"
        label="Asosiy koʻrsatkichlar"
        dense
        items={[
          stat(Users, 'Jami foydalanuvchilar', total),
          stat(CalendarCheck, 'Bugun faol', activeToday),
          stat(Activity, 'Hafta davomida faol', activeWeek),
          stat(CircleDot, 'Hozir onlayn', online),
          stat(FileCheck2, 'Yechilgan savollar', practiceAnswers + battleAnswers),
          stat(Swords, 'Oʻtkazilgan battlelar', battles),
          stat(Crown, 'PRO foydalanuvchilar', pro),
          stat(Users, `${CHART_DAYS} kunda roʻyxatdan oʻtgan`, lastMonth),
        ]}
      />
      <section className="mt-6 rounded-card border-2 border-border-strong bg-card p-5">
        <h2 className="text-lg">Roʻyxatdan oʻtishlar</h2>
        <p className="text-sm text-muted-foreground">Oxirgi {CHART_DAYS} kun, Toshkent vaqti</p>
        <div className="mt-4">
          <RegistrationsChart rows={rows} />
        </div>
      </section>
    </>
  );
}
