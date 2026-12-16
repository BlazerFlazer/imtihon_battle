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
import { db } from '@/lib/db';
import { formatNumber, tashkentDateKey } from '@/lib/shared/format';
import { dateKeyToDate, shiftDateKey } from '@/lib/shared/progression';
import { RegistrationsChart, type RegistrationRow } from './_components/registrations-chart';

export const metadata: Metadata = { title: 'Dashboard' };
export const dynamic = 'force-dynamic';

const ONLINE_WINDOW_MS = 5 * 60_000;
const CHART_DAYS = 30;

function Stat({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: number }) {
  return (
    <div className="rounded-card border border-border bg-card p-4">
      <p className="flex items-center gap-1.5 text-sm font-semibold text-muted-foreground">
        <Icon className="size-4 text-primary" aria-hidden="true" />
        {label}
      </p>
      <p className="mt-1 text-3xl font-extrabold tabular-nums">{formatNumber(value)}</p>
    </div>
  );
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
      <h1 className="text-2xl font-extrabold sm:text-3xl">Dashboard</h1>
      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat icon={Users} label="Jami foydalanuvchilar" value={total} />
        <Stat icon={CalendarCheck} label="Bugun faol" value={activeToday} />
        <Stat icon={Activity} label="Hafta davomida faol" value={activeWeek} />
        <Stat icon={CircleDot} label="Hozir onlayn" value={online} />
        <Stat
          icon={FileCheck2}
          label="Yechilgan savollar"
          value={practiceAnswers + battleAnswers}
        />
        <Stat icon={Swords} label="Oʻtkazilgan battlelar" value={battles} />
        <Stat icon={Crown} label="PRO foydalanuvchilar" value={pro} />
        <Stat icon={Users} label={`${CHART_DAYS} kunda roʻyxatdan oʻtgan`} value={lastMonth} />
      </div>
      <section className="mt-6 rounded-card border border-border bg-card p-5">
        <h2 className="text-lg font-extrabold">Roʻyxatdan oʻtishlar</h2>
        <p className="text-sm text-muted-foreground">Oxirgi {CHART_DAYS} kun, Toshkent vaqti</p>
        <div className="mt-4">
          <RegistrationsChart rows={rows} />
        </div>
      </section>
    </>
  );
}
