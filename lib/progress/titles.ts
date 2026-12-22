import 'server-only';
import { db, type Prisma } from '@/lib/db';
import {
  APP_TIMEZONE,
  NIGHT_HOURS,
  QUICK_ANSWER_MS,
  YUZLIK_WEEKLY_CORRECT,
} from '@/lib/shared/constants';
import { tashkentWeekStartKey } from '@/lib/shared/progression';
import {
  parseTitleKey,
  TITLE_CODES,
  type TitleCode,
  type TitleLabel,
  type TitleView,
} from '@/lib/shared/titles';

type Tx = Prisma.TransactionClient;

export interface TitleChecks {
  /** New streak from touchStreak. */
  streak?: number | null;
  /** A correct answer in this topic: check its subject's total for "<Subject> jangchisi". */
  correctInTopicId?: string;
  /** A battle has just finished for this player: check fast correct answers ("Tezkor"). */
  battleFinished?: boolean;
  /** An answer was given at night (Tashkent): check the night total ("Tungi boyqush"). */
  nightAnswer?: boolean;
}

/** True when `now` falls in the Tashkent night hours that count for "Tungi boyqush". */
export function isNightInTashkent(now: Date): boolean {
  const hour = Number(
    new Intl.DateTimeFormat('en-GB', { timeZone: APP_TIMEZONE, hour: '2-digit', hourCycle: 'h23' })
      .format(now)
      .slice(0, 2),
  );
  return (NIGHT_HOURS as readonly number[]).includes(hour);
}

/**
 * Awards the titles the checks have earned, inside the caller's transaction. Each check first
 * makes sure the title is not owned yet, so the counting queries run only until it is earned.
 * Returns how many titles were awarded now.
 */
export async function grantTitles(
  tx: Tx,
  userId: string,
  now: Date,
  checks: TitleChecks,
): Promise<number> {
  let awarded = 0;
  if (checks.streak) {
    awarded += await tx.$executeRaw`
      INSERT INTO "UserTitle" ("userId", "titleCode", "awardedAt")
      SELECT ${userId}, "code", ${now} FROM "Title"
      WHERE "code" IN ('STREAK_7', 'STREAK_30', 'STREAK_100') AND "threshold" <= ${checks.streak}
      ON CONFLICT DO NOTHING`;
  }
  if (checks.correctInTopicId) {
    awarded += await tx.$executeRaw`
      INSERT INTO "UserTitle" ("userId", "titleCode", "subjectId", "awardedAt")
      SELECT ${userId}, 'SUBJECT_WARRIOR', t."subjectId", ${now} FROM "Topic" t
      WHERE t."id" = ${checks.correctInTopicId}
        AND NOT EXISTS (
          SELECT 1 FROM "UserTitle" WHERE "userId" = ${userId}
            AND "titleCode" = 'SUBJECT_WARRIOR' AND "subjectId" = t."subjectId"
        )
        AND (
          SELECT COALESCE(SUM(s."correct"), 0) FROM "TopicStat" s
          JOIN "Topic" st ON st."id" = s."topicId"
          WHERE s."userId" = ${userId} AND st."subjectId" = t."subjectId"
        ) >= (SELECT "threshold" FROM "Title" WHERE "code" = 'SUBJECT_WARRIOR')
      ON CONFLICT DO NOTHING`;
  }
  if (checks.battleFinished) {
    awarded += await tx.$executeRaw`
      INSERT INTO "UserTitle" ("userId", "titleCode", "awardedAt")
      SELECT ${userId}, 'QUICK', ${now}
      WHERE NOT EXISTS (
          SELECT 1 FROM "UserTitle" WHERE "userId" = ${userId} AND "titleCode" = 'QUICK'
        )
        AND (
          SELECT COUNT(*) FROM "BattleAnswer"
          WHERE "userId" = ${userId} AND "isCorrect" AND "timeMs" < ${QUICK_ANSWER_MS}
        ) >= (SELECT "threshold" FROM "Title" WHERE "code" = 'QUICK')
      ON CONFLICT DO NOTHING`;
  }
  if (checks.nightAnswer) {
    const hours = [...NIGHT_HOURS];
    awarded += await tx.$executeRaw`
      INSERT INTO "UserTitle" ("userId", "titleCode", "awardedAt")
      SELECT ${userId}, 'NIGHT_OWL', ${now}
      WHERE NOT EXISTS (
          SELECT 1 FROM "UserTitle" WHERE "userId" = ${userId} AND "titleCode" = 'NIGHT_OWL'
        )
        AND (
          (SELECT COUNT(*) FROM "Answer" WHERE "userId" = ${userId}
            AND EXTRACT(HOUR FROM ("createdAt" AT TIME ZONE 'UTC') AT TIME ZONE ${APP_TIMEZONE})::int
              = ANY(${hours}::int[]))
          + (SELECT COUNT(*) FROM "BattleAnswer" WHERE "userId" = ${userId}
            AND EXTRACT(HOUR FROM ("createdAt" AT TIME ZONE 'UTC') AT TIME ZONE ${APP_TIMEZONE})::int
              = ANY(${hours}::int[]))
        ) >= (SELECT "threshold" FROM "Title" WHERE "code" = 'NIGHT_OWL')
      ON CONFLICT DO NOTHING`;
  }
  return awarded;
}

/**
 * The secret YUZLIK badge: 100 correct answers (practice and battles) within one Tashkent week.
 * Returns 1 when it was awarded now.
 */
export async function grantYuzlik(tx: Tx, userId: string, now: Date): Promise<number> {
  const weekStart = new Date(`${tashkentWeekStartKey(now)}T00:00:00+05:00`);
  return tx.$executeRaw`
    INSERT INTO "UserBadge" ("userId", "badgeId", "awardedAt")
    SELECT ${userId}, "id", ${now} FROM "Badge"
    WHERE "code" = 'YUZLIK'
      AND NOT EXISTS (
        SELECT 1 FROM "UserBadge" ub WHERE ub."userId" = ${userId} AND ub."badgeId" = "Badge"."id"
      )
      AND (
        (SELECT COUNT(*) FROM "Answer"
          WHERE "userId" = ${userId} AND "isCorrect" AND "createdAt" >= ${weekStart})
        + (SELECT COUNT(*) FROM "BattleAnswer"
          WHERE "userId" = ${userId} AND "isCorrect" AND "createdAt" >= ${weekStart})
      ) >= ${YUZLIK_WEEKLY_CORRECT}
    ON CONFLICT DO NOTHING`;
}

const titleSelect = {
  titleCode: true,
  subjectId: true,
  awardedAt: true,
  seenAt: true,
  title: { select: { threshold: true } },
} satisfies Prisma.UserTitleSelect;

/** All titles the user has earned, newest first, with the subject name for per-subject ones. */
export async function listTitles(userId: string): Promise<TitleView[]> {
  const rows = await db.userTitle.findMany({
    where: { userId },
    orderBy: { awardedAt: 'desc' },
    select: titleSelect,
  });
  const subjectIds = rows.map((row) => row.subjectId).filter(Boolean);
  const subjects = subjectIds.length
    ? await db.subject.findMany({
        where: { id: { in: subjectIds } },
        select: { id: true, title: true },
      })
    : [];
  const subjectTitle = new Map(subjects.map((subject) => [subject.id, subject.title]));
  return rows.map((row) => ({
    code: row.titleCode as TitleCode,
    subjectId: row.subjectId || null,
    subjectTitle: (subjectTitle.get(row.subjectId) as TitleView['subjectTitle']) ?? null,
    threshold: row.title.threshold,
    awardedAt: row.awardedAt.toISOString(),
    seen: row.seenAt !== null,
  }));
}

/**
 * The titles shown under names (in the ranking): each chosen key with the subject name for a
 * per-subject title. Keys whose subject no longer exists are left out.
 */
export async function titleLabels(keys: (string | null)[]): Promise<Map<string, TitleLabel>> {
  const parsed = [...new Set(keys.filter((key): key is string => Boolean(key)))].map((key) => ({
    key,
    ...parseTitleKey(key),
  }));
  const subjectIds = [...new Set(parsed.map((item) => item.subjectId).filter(Boolean))];
  const subjects = subjectIds.length
    ? await db.subject.findMany({
        where: { id: { in: subjectIds } },
        select: { id: true, title: true },
      })
    : [];
  const subjectTitle = new Map(
    subjects.map((subject) => [subject.id, subject.title as TitleLabel['subject']]),
  );
  const labels = new Map<string, TitleLabel>();
  for (const item of parsed) {
    if (!(TITLE_CODES as readonly string[]).includes(item.code)) continue;
    const subject = item.subjectId ? subjectTitle.get(item.subjectId) : null;
    if (item.subjectId && !subject) continue;
    labels.set(item.key, { code: item.code as TitleCode, subject: subject ?? null });
  }
  return labels;
}

export async function markTitlesSeen(userId: string): Promise<void> {
  await db.userTitle.updateMany({ where: { userId, seenAt: null }, data: { seenAt: new Date() } });
}
