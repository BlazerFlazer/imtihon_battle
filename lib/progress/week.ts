import 'server-only';
import { db } from '@/lib/db';
import { tashkentDateKey } from '@/lib/shared/format';
import type { WeekDay } from '@/lib/shared/habits';
import { dateKeyToDate, shiftDateKey, tashkentWeekStartKey } from '@/lib/shared/progression';

/**
 * This Tashkent week, Monday to Sunday: days with any answer (tests or battles), days a freeze
 * covered, today, and the rest. A missed day is drawn plainly: the strip records, it does not
 * scold.
 */
export async function weekDays(userId: string, now = new Date()): Promise<WeekDay[]> {
  const monday = tashkentWeekStartKey(now);
  const sunday = shiftDateKey(monday, 6);
  const today = tashkentDateKey(now);
  const [active, frozen] = await Promise.all([
    db.$queryRaw<{ day: string }[]>`
      SELECT DISTINCT to_char(((t."createdAt" AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Tashkent')::date, 'YYYY-MM-DD') AS day
      FROM (
        SELECT "createdAt" FROM "Answer" WHERE "userId" = ${userId}
        UNION ALL
        SELECT "createdAt" FROM "BattleAnswer" WHERE "userId" = ${userId}
      ) AS t
      WHERE ((t."createdAt" AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Tashkent')::date
        BETWEEN ${monday}::date AND ${sunday}::date`,
    db.streakFreeze.findMany({
      where: { userId, date: { gte: dateKeyToDate(monday), lte: dateKeyToDate(sunday) } },
      select: { date: true },
    }),
  ]);
  const done = new Set(active.map((row) => row.day));
  const frozenDays = new Set(frozen.map((row) => row.date.toISOString().slice(0, 10)));
  return Array.from({ length: 7 }, (_, index) => {
    const date = shiftDateKey(monday, index);
    const state = done.has(date)
      ? 'done'
      : frozenDays.has(date)
        ? 'frozen'
        : date === today
          ? 'today'
          : date < today
            ? 'missed'
            : 'future';
    return { date, state };
  });
}
