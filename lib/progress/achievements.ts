import 'server-only';
import { db, type Prisma } from '@/lib/db';
import { PERFECT_TEST_MIN_QUESTIONS } from '@/lib/shared/constants';
import { tashkentDateKey } from '@/lib/shared/format';
import { dateKeyToDate, freezeCover, weekStartOfKey } from '@/lib/shared/progression';
import type { LocalizedText } from '@/lib/shared/localized';
import { grantTitles, grantYuzlik, type TitleChecks } from './titles';
import { streakBadgeCodes, type BadgeCode, type BadgeView } from '@/lib/shared/ranking';

type Tx = Prisma.TransactionClient;

const CORRECT_ANSWERS_BADGE = 100;

/**
 * Counts today as active and moves the streak: +1 after yesterday, or after days the weekly
 * freezes cover (recorded in StreakFreeze); otherwise a new run of 1.
 * Returns the new streak, or null when today was already counted (nothing changed).
 * The caller can skip the call when it already knows `lastActiveDate` is today.
 */
export async function touchStreak(tx: Tx, userId: string, now: Date): Promise<number | null> {
  const today = tashkentDateKey(now);
  // Row lock: two first-answers-of-the-day racing must not both move the streak.
  const rows = await tx.$queryRaw<
    { streak: number; lastActiveDate: Date | null; lastFreezeWeek: Date | null }[]
  >`SELECT "streak", "lastActiveDate", "lastFreezeWeek" FROM "User" WHERE "id" = ${userId} FOR UPDATE`;
  const row = rows[0];
  if (!row) return null;
  const last = row.lastActiveDate?.toISOString().slice(0, 10) ?? null;
  if (last === today) return null;

  const covered = freezeCover(row.lastActiveDate, today, row.lastFreezeWeek);
  const streak = covered ? row.streak + 1 : 1;
  if (covered && covered.length > 0) {
    await tx.streakFreeze.createMany({
      data: covered.map((day) => ({
        userId,
        date: dateKeyToDate(day),
        weekStart: dateKeyToDate(weekStartOfKey(day)),
      })),
      skipDuplicates: true,
    });
  }
  const lastFreeze = covered?.at(-1);
  await tx.$executeRaw`
    UPDATE "User" SET
      "streak" = ${streak},
      "longestStreak" = GREATEST("longestStreak", ${streak}),
      "lastActiveDate" = ${today}::date,
      "lastFreezeWeek" = COALESCE(${lastFreeze ? weekStartOfKey(lastFreeze) : null}::date, "lastFreezeWeek")
    WHERE "id" = ${userId}`;
  return streak;
}

/** True when `lastActiveDate` (a @db.Date) is already today in Tashkent. */
export function activeToday(lastActiveDate: Date | null, now: Date): boolean {
  return lastActiveDate?.toISOString().slice(0, 10) === tashkentDateKey(now);
}

export interface BadgeChecks extends TitleChecks {
  /** New streak from touchStreak. */
  streak?: number | null;
  /** A test that has just been finished. */
  finishedTest?: { correct: number; total: number };
  /** Placed first in a battle with at least two players. */
  wonBattle?: boolean;
  /** An answer was correct: check the lifetime total of correct answers. */
  answeredCorrectly?: boolean;
}

/**
 * Awards whatever the checks have earned and returns how many badges are new, inside the caller's transaction. Already owned badges
 * are skipped by the primary key, so repeated or racing calls award each badge once.
 */
export async function grantBadges(
  tx: Tx,
  userId: string,
  now: Date,
  checks: BadgeChecks,
): Promise<number> {
  const codes: BadgeCode[] = [];
  if (checks.streak) codes.push(...streakBadgeCodes(checks.streak));
  if (checks.finishedTest) {
    codes.push('FIRST_TEST');
    const { correct, total } = checks.finishedTest;
    if (total >= PERFECT_TEST_MIN_QUESTIONS && correct === total) codes.push('PERFECT_TEST');
  }
  if (checks.wonBattle) codes.push('FIRST_WIN');

  let awarded = 0;
  if (codes.length > 0) {
    awarded += await tx.$executeRaw`
      INSERT INTO "UserBadge" ("userId", "badgeId", "awardedAt")
      SELECT ${userId}, "id", ${now} FROM "Badge" WHERE "code" = ANY(${codes}::text[])
      ON CONFLICT DO NOTHING`;
  }
  if (checks.answeredCorrectly) {
    // TopicStat holds a handful of rows per user, so the total is cheap; it counts battles too.
    awarded += await tx.$executeRaw`
      INSERT INTO "UserBadge" ("userId", "badgeId", "awardedAt")
      SELECT ${userId}, "id", ${now} FROM "Badge"
      WHERE "code" = 'CORRECT_100'
        AND NOT EXISTS (
          SELECT 1 FROM "UserBadge" ub WHERE ub."userId" = ${userId} AND ub."badgeId" = "Badge"."id"
        )
        AND (SELECT COALESCE(SUM("correct"), 0) FROM "TopicStat" WHERE "userId" = ${userId})
          >= ${CORRECT_ANSWERS_BADGE}
      ON CONFLICT DO NOTHING`;
    awarded += await grantYuzlik(tx, userId, now);
  }
  // Titles count too: the client asks for both celebrations on the same signal.
  awarded += await grantTitles(tx, userId, now, checks);
  return awarded;
}

/** Badges awarded but not yet celebrated, oldest first. */
export async function unseenBadges(userId: string): Promise<BadgeView[]> {
  const rows = await db.userBadge.findMany({
    where: { userId, seenAt: null },
    orderBy: { awardedAt: 'asc' },
    take: 10,
    select: { awardedAt: true, badge: { select: { code: true, title: true, description: true } } },
  });
  return rows.map((row) => ({
    code: row.badge.code,
    title: row.badge.title as LocalizedText,
    description: row.badge.description as LocalizedText,
    awardedAt: row.awardedAt.toISOString(),
  }));
}

export async function markBadgesSeen(userId: string, codes: string[]): Promise<void> {
  await db.userBadge.updateMany({
    where: { userId, seenAt: null, badge: { code: { in: codes } } },
    data: { seenAt: new Date() },
  });
}
