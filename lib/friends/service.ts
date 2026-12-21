import 'server-only';
import { randomInt } from 'node:crypto';
import { ApiError, notFound } from '@/lib/api/errors';
import { isProActive } from '@/lib/auth/users';
import { completeOnboardingStep } from '@/lib/progress/habits';
import { db, Prisma, type User } from '@/lib/db';
import { battleDisplayName } from '@/lib/shared/battle';
import { FRIEND_LIMIT } from '@/lib/shared/constants';
import { currentStreak, dateKeyToDate, tashkentWeekStartKey } from '@/lib/shared/progression';
import type { FriendView, InviteLinks, InviterView, OpponentView } from '@/lib/shared/ranking';

/** Bot deep links carry `start=friend_<code>`; the Mini App gets the same via startapp. */
export const FRIEND_START_PARAM_PREFIX = 'friend_';

// No 0/o, 1/l/i: the code may be read aloud or typed from a screenshot.
const INVITE_ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789';
const INVITE_CODE_LENGTH = 8;
export const INVITE_CODE_PATTERN = /^[a-hj-km-np-z2-9]{8}$/;

function randomInviteCode(): string {
  let code = '';
  for (let i = 0; i < INVITE_CODE_LENGTH; i += 1) {
    code += INVITE_ALPHABET[randomInt(INVITE_ALPHABET.length)];
  }
  return code;
}

function isUniqueViolation(error: unknown): boolean {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002';
}

export function inviteLinks(code: string): InviteLinks {
  const app = (process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000').replace(/\/$/, '');
  const bot = process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME;
  return {
    code,
    web: `${app}/invite/${code}`,
    bot: bot ? `https://t.me/${bot}?start=${FRIEND_START_PARAM_PREFIX}${code}` : null,
  };
}

/** The user's personal invite code, created on first use. */
export async function getInviteLinks(user: User): Promise<InviteLinks> {
  if (user.inviteCode) return inviteLinks(user.inviteCode);
  for (let attempt = 0; attempt < 5; attempt += 1) {
    try {
      // Conditional, so two tabs asking at once end up with the same code.
      await db.user.updateMany({
        where: { id: user.id, inviteCode: null },
        data: { inviteCode: randomInviteCode() },
      });
      const fresh = await db.user.findUniqueOrThrow({
        where: { id: user.id },
        select: { inviteCode: true },
      });
      if (fresh.inviteCode) return inviteLinks(fresh.inviteCode);
    } catch (error) {
      if (!isUniqueViolation(error)) throw error;
    }
  }
  throw new ApiError(500, 'INTERNAL');
}

export async function findInviter(code: string): Promise<InviterView | null> {
  if (!INVITE_CODE_PATTERN.test(code)) return null;
  const inviter = await db.user.findUnique({
    where: { inviteCode: code },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      photoUrl: true,
      level: true,
      isBanned: true,
    },
  });
  if (!inviter || inviter.isBanned) return null;
  return {
    userId: inviter.id,
    name: battleDisplayName(inviter.firstName, inviter.lastName),
    photoUrl: inviter.photoUrl,
    level: inviter.level,
  };
}

export async function areFriends(userId: string, otherId: string): Promise<boolean> {
  const row = await db.friendship.findUnique({
    where: { userId_friendId: { userId, friendId: otherId } },
    select: { userId: true },
  });
  return row !== null;
}

/** Friendship is mutual: both rows are written together and removed together. */
async function befriend(userId: string, friendId: string): Promise<void> {
  if (userId === friendId) throw new ApiError(400, 'SELF_INVITE');
  if (await areFriends(userId, friendId)) return;
  const [mine, theirs] = await Promise.all([
    db.friendship.count({ where: { userId } }),
    db.friendship.count({ where: { userId: friendId } }),
  ]);
  if (mine >= FRIEND_LIMIT || theirs >= FRIEND_LIMIT) throw new ApiError(409, 'FRIEND_LIMIT');
  await db.friendship.createMany({
    data: [
      { userId, friendId },
      { userId: friendId, friendId: userId },
    ],
    skipDuplicates: true,
  });
}

export async function acceptInvite(user: User, code: string): Promise<InviterView> {
  const inviter = await findInviter(code);
  if (!inviter) throw notFound();
  await befriend(user.id, inviter.userId);
  // The step belongs to the one who invited: their link brought a friend in.
  await completeOnboardingStep(db, inviter.userId, 'FRIEND_INVITED');
  return inviter;
}

/** One-tap add after a battle: only someone who played in the same battle. */
export async function addOpponent(user: User, otherId: string): Promise<void> {
  const shared = await db.$queryRaw<{ found: number }[]>`
    SELECT 1 AS "found"
    FROM "BattlePlayer" me
    JOIN "BattlePlayer" them ON them."battleId" = me."battleId"
    JOIN "User" u ON u."id" = them."userId"
    WHERE me."userId" = ${user.id} AND them."userId" = ${otherId} AND NOT u."isBanned"
    LIMIT 1`;
  if (shared.length === 0) throw new ApiError(403, 'NOT_OPPONENT');
  await befriend(user.id, otherId);
}

export async function removeFriend(user: User, otherId: string): Promise<void> {
  await db.friendship.deleteMany({
    where: {
      OR: [
        { userId: user.id, friendId: otherId },
        { userId: otherId, friendId: user.id },
      ],
    },
  });
}

export async function listFriends(user: User, now: Date = new Date()): Promise<FriendView[]> {
  const rows = await db.friendship.findMany({
    where: { userId: user.id, friend: { isBanned: false } },
    select: {
      friend: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          photoUrl: true,
          level: true,
          proUntil: true,
          streak: true,
          lastActiveDate: true,
          lastFreezeWeek: true,
          weeklyXp: {
            where: { weekStart: dateKeyToDate(tashkentWeekStartKey(now)) },
            select: { xp: true },
          },
        },
      },
    },
  });
  return rows
    .map(({ friend }) => ({
      userId: friend.id,
      name: battleDisplayName(friend.firstName, friend.lastName),
      photoUrl: friend.photoUrl,
      level: friend.level,
      isPro: isProActive(friend, now),
      streak: currentStreak(friend.streak, friend.lastActiveDate, now, friend.lastFreezeWeek),
      weeklyXp: friend.weeklyXp[0]?.xp ?? 0,
    }))
    .sort((a, b) => b.weeklyXp - a.weeklyXp || a.name.localeCompare(b.name));
}

/** Other players of a battle I took part in, with whether they are already my friends. */
export async function battleOpponents(user: User, code: string): Promise<OpponentView[]> {
  const battle = await db.battle.findUnique({
    where: { code },
    select: {
      players: {
        orderBy: [{ rank: 'asc' }, { joinedAt: 'asc' }],
        select: {
          userId: true,
          user: { select: { firstName: true, lastName: true, photoUrl: true, isBanned: true } },
        },
      },
    },
  });
  if (!battle) throw notFound();
  if (!battle.players.some((player) => player.userId === user.id)) {
    throw new ApiError(403, 'NOT_IN_BATTLE');
  }
  const others = battle.players.filter(
    (player) => player.userId !== user.id && !player.user.isBanned,
  );
  const friends = await db.friendship.findMany({
    where: { userId: user.id, friendId: { in: others.map((player) => player.userId) } },
    select: { friendId: true },
  });
  const friendIds = new Set(friends.map((friendship) => friendship.friendId));
  return others.map((player) => ({
    userId: player.userId,
    name: battleDisplayName(player.user.firstName, player.user.lastName),
    photoUrl: player.user.photoUrl,
    isFriend: friendIds.has(player.userId),
  }));
}
