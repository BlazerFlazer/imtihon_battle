import 'server-only';
import { db, type User } from '@/lib/db';
import { isProActive } from '@/lib/auth/users';
import { FREE_DAILY_QUESTION_LIMIT } from '@/lib/shared/constants';
import { nextTashkentMidnight, tashkentDateKey } from '@/lib/shared/format';
import type { DailyUsageInfo } from '@/lib/shared/practice';
import { dateKeyToDate } from '@/lib/shared/progression';

export function usageInfo(used: number, isPro: boolean, now = new Date()): DailyUsageInfo {
  return {
    used,
    limit: isPro ? null : FREE_DAILY_QUESTION_LIMIT,
    remaining: isPro ? null : Math.max(0, FREE_DAILY_QUESTION_LIMIT - used),
    isPro,
    resetsAt: nextTashkentMidnight(now).toISOString(),
  };
}

export async function getDailyUsage(
  user: Pick<User, 'id' | 'proUntil'>,
  now = new Date(),
): Promise<DailyUsageInfo> {
  const row = await db.dailyUsage.findUnique({
    where: { userId_date: { userId: user.id, date: dateKeyToDate(tashkentDateKey(now)) } },
    select: { count: true },
  });
  return usageInfo(row?.count ?? 0, isProActive(user, now), now);
}
