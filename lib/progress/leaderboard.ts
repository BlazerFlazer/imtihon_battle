import 'server-only';
import { unstable_cache } from 'next/cache';
import { isProActive } from '@/lib/auth/users';
import { db, type User } from '@/lib/db';
import { battleDisplayName } from '@/lib/shared/battle';
import {
  AVATAR_FRAMES,
  LEADERBOARD_CACHE_SECONDS,
  LEADERBOARD_SIZE,
  type AvatarFrame,
} from '@/lib/shared/constants';
import {
  currentStreak,
  dateKeyToDate,
  nextWeekStart,
  tashkentWeekStartKey,
} from '@/lib/shared/progression';
import {
  competitionRanks,
  type LeaderboardPeriod,
  type LeaderboardScope,
  type RankingEntry,
  type RankingView,
} from '@/lib/shared/ranking';
import type { TitleLabel } from '@/lib/shared/titles';
import { titleLabels } from './titles';

export const LEADERBOARD_CACHE_TAG = 'leaderboard';

/*
 * Only ranked XP counts: practice beyond the daily cap and solo battles add nothing, and PRO
 * buys no XP, so a place in the ranking cannot be bought (spec: "Рейтинг нельзя купить").
 */

const userSelect = {
  id: true,
  firstName: true,
  lastName: true,
  photoUrl: true,
  level: true,
  proUntil: true,
  streak: true,
  lastActiveDate: true,
  lastFreezeWeek: true,
  titleCode: true,
  avatarFrame: true,
} as const;

type RankedUser = Pick<
  User,
  | 'id'
  | 'firstName'
  | 'lastName'
  | 'photoUrl'
  | 'level'
  | 'proUntil'
  | 'streak'
  | 'lastActiveDate'
  | 'lastFreezeWeek'
  | 'titleCode'
  | 'avatarFrame'
>;

const NO_TITLES = new Map<string, TitleLabel>();

function toEntry(
  user: RankedUser,
  xp: number,
  rank: number,
  now: Date,
  titles: Map<string, TitleLabel> = NO_TITLES,
): RankingEntry {
  return {
    rank,
    userId: user.id,
    name: battleDisplayName(user.firstName, user.lastName),
    photoUrl: user.photoUrl,
    level: user.level,
    isPro: isProActive(user, now),
    streak: currentStreak(user.streak, user.lastActiveDate, now, user.lastFreezeWeek),
    xp,
    title: (user.titleCode && titles.get(user.titleCode)) || null,
    frame: (AVATAR_FRAMES as readonly string[]).includes(user.avatarFrame ?? '')
      ? (user.avatarFrame as AvatarFrame)
      : null,
  };
}

async function ranked(
  rows: { user: RankedUser; xp: number }[],
  now: Date,
): Promise<RankingEntry[]> {
  const ranks = competitionRanks(rows.map((row) => row.xp));
  const titles = await titleLabels(rows.map((row) => row.user.titleCode));
  return rows.map((row, index) =>
    toEntry(row.user, row.xp, ranks[index] ?? index + 1, now, titles),
  );
}

async function topAllTime(now: Date) {
  const users = await db.user.findMany({
    where: { isBanned: false, rankedXp: { gt: 0 } },
    orderBy: [{ rankedXp: 'desc' }, { createdAt: 'asc' }],
    take: LEADERBOARD_SIZE,
    select: { ...userSelect, rankedXp: true },
  });
  return ranked(
    users.map((user) => ({ user, xp: user.rankedXp })),
    now,
  );
}

async function topWeek(weekKey: string, now: Date) {
  const rows = await db.weeklyXp.findMany({
    where: { weekStart: dateKeyToDate(weekKey), xp: { gt: 0 }, user: { isBanned: false } },
    orderBy: [{ xp: 'desc' }, { userId: 'asc' }],
    take: LEADERBOARD_SIZE,
    select: { xp: true, user: { select: userSelect } },
  });
  return ranked(rows, now);
}

/** The global top lists are the same for everyone, so they are cached briefly. */
const cachedTop = unstable_cache(
  async (period: LeaderboardPeriod, weekKey: string): Promise<RankingEntry[]> => {
    const now = new Date();
    return period === 'week' ? topWeek(weekKey, now) : topAllTime(now);
  },
  ['leaderboard-top'],
  { revalidate: LEADERBOARD_CACHE_SECONDS, tags: [LEADERBOARD_CACHE_TAG] },
);

/**
 * The top of this week's ranking for the landing page: name with the last name's initial and XP
 * only, no photo or username (visitors see it without signing in).
 */
export async function getWeeklyTop(
  limit: number,
  now: Date = new Date(),
): Promise<{ rank: number; name: string; xp: number }[]> {
  const entries = await cachedTop('week', tashkentWeekStartKey(now));
  return entries.slice(0, limit).map(({ rank, name, xp }) => ({ rank, name, xp }));
}

/** The viewer's own row, ranked live against everyone (null while they have no XP). */
async function myGlobalRow(
  user: User,
  period: LeaderboardPeriod,
  weekKey: string,
  now: Date,
): Promise<RankingEntry | null> {
  if (period === 'all') {
    if (user.rankedXp <= 0) return null;
    const ahead = await db.user.count({
      where: { isBanned: false, rankedXp: { gt: user.rankedXp } },
    });
    return toEntry(user, user.rankedXp, ahead + 1, now, await titleLabels([user.titleCode]));
  }
  const weekStart = dateKeyToDate(weekKey);
  const mine = await db.weeklyXp.findUnique({
    where: { userId_weekStart: { userId: user.id, weekStart } },
    select: { xp: true },
  });
  if (!mine || mine.xp <= 0) return null;
  const ahead = await db.weeklyXp.count({
    where: { weekStart, xp: { gt: mine.xp }, user: { isBanned: false } },
  });
  return toEntry(user, mine.xp, ahead + 1, now, await titleLabels([user.titleCode]));
}

/** Me and my friends, everyone listed (also with 0 XP), never cached. */
async function friendsRanking(
  user: User,
  period: LeaderboardPeriod,
  weekKey: string,
  now: Date,
): Promise<RankingEntry[]> {
  const friendships = await db.friendship.findMany({
    where: { userId: user.id, friend: { isBanned: false } },
    select: { friendId: true },
  });
  const ids = [user.id, ...friendships.map((friendship) => friendship.friendId)];
  const users = await db.user.findMany({
    where: { id: { in: ids } },
    select: { ...userSelect, rankedXp: true },
  });
  let xpById = new Map(users.map((member) => [member.id, member.rankedXp]));
  if (period === 'week') {
    const weekly = await db.weeklyXp.findMany({
      where: { weekStart: dateKeyToDate(weekKey), userId: { in: ids } },
      select: { userId: true, xp: true },
    });
    xpById = new Map(weekly.map((row) => [row.userId, row.xp]));
  }
  const rows = users
    .map((member) => ({ user: member, xp: xpById.get(member.id) ?? 0 }))
    .sort((a, b) => b.xp - a.xp || a.user.firstName.localeCompare(b.user.firstName));
  return ranked(rows, now);
}

export async function getRanking(
  user: User,
  period: LeaderboardPeriod,
  scope: LeaderboardScope,
  now: Date = new Date(),
): Promise<RankingView> {
  const weekKey = tashkentWeekStartKey(now);
  const base = { period, scope, meId: user.id, weekEndsAt: nextWeekStart(now).toISOString() };

  if (scope === 'friends') {
    return { ...base, entries: await friendsRanking(user, period, weekKey, now), me: null };
  }
  const [entries, me] = await Promise.all([
    cachedTop(period, weekKey),
    myGlobalRow(user, period, weekKey, now),
  ]);
  const listed = entries.some((entry) => entry.userId === user.id);
  return { ...base, entries, me: listed ? null : me };
}

/** Weekly and all-time places for the dashboard and profile (null = no XP yet). */
export async function getMyPlaces(
  user: User,
  now: Date = new Date(),
): Promise<{ week: RankingEntry | null; all: RankingEntry | null }> {
  const weekKey = tashkentWeekStartKey(now);
  const [week, all] = await Promise.all([
    myGlobalRow(user, 'week', weekKey, now),
    myGlobalRow(user, 'all', weekKey, now),
  ]);
  return { week, all };
}

/**
 * Correct answers (practice and battles) on each day of this Tashkent week, Monday first: the
 * small chart a ranking row shows on hover. Days still ahead count as 0.
 */
export async function weekActivity(userId: string, now: Date = new Date()): Promise<number[]> {
  const weekKey = tashkentWeekStartKey(now);
  const from = new Date(`${weekKey}T00:00:00+05:00`);
  const rows = await db.$queryRaw<{ day: number; count: bigint }[]>`
    -- createdAt is stored as UTC without a zone.
    SELECT EXTRACT(ISODOW FROM (("createdAt" AT TIME ZONE 'UTC') AT TIME ZONE 'Asia/Tashkent'))::int AS day,
           COUNT(*) AS count
    FROM (
      SELECT "createdAt" FROM "Answer"
        WHERE "userId" = ${userId} AND "isCorrect"
          AND "createdAt" >= (${from}::timestamptz AT TIME ZONE 'UTC')
      UNION ALL
      SELECT "createdAt" FROM "BattleAnswer"
        WHERE "userId" = ${userId} AND "isCorrect"
          AND "createdAt" >= (${from}::timestamptz AT TIME ZONE 'UTC')
    ) correct
    GROUP BY 1`;
  const days = Array.from({ length: 7 }, () => 0);
  for (const row of rows) if (row.day >= 1 && row.day <= 7) days[row.day - 1] = Number(row.count);
  return days;
}
