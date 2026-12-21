import 'server-only';
import { randomInt } from 'node:crypto';
import { db, type Prisma } from '@/lib/db';
import { REWARD_BONUS_ODDS, REWARD_LUCKY_ODDS } from '@/lib/shared/constants';
import type { RewardView } from '@/lib/shared/habits';

type Tx = Prisma.TransactionClient;

export interface RolledRewards {
  /** Extra XP (the battle's XP once more), already added to xp, rankedXp and WeeklyXp. */
  bonusXp: number;
  luckyBadge: boolean;
}

/**
 * The surprise after a ranked battle, rolled on the server with a crypto RNG: about 1 in 4
 * doubles the battle's XP (it counts for the ranking, like the XP it doubles), 1 in 20 brings the
 * rare LUCKY badge if the player does not have it yet. Game rewards only.
 */
export async function rollBattleRewards(
  tx: Tx,
  input: { userId: string; battleId: string; battleXp: number; weekKey: string; now: Date },
): Promise<RolledRewards> {
  const { userId, battleId, battleXp, weekKey, now } = input;
  const result: RolledRewards = { bonusXp: 0, luckyBadge: false };

  if (battleXp > 0 && randomInt(REWARD_BONUS_ODDS) === 0) {
    const created = await tx.reward.createMany({
      data: [{ userId, battleId, kind: 'BONUS_XP', xp: battleXp, createdAt: now }],
      skipDuplicates: true,
    });
    if (created.count > 0) {
      result.bonusXp = battleXp;
      await tx.user.update({
        where: { id: userId },
        data: { xp: { increment: battleXp }, rankedXp: { increment: battleXp } },
      });
      await tx.$executeRaw`
        INSERT INTO "WeeklyXp" ("userId", "weekStart", "xp")
        VALUES (${userId}, ${weekKey}::date, ${battleXp})
        ON CONFLICT ("userId", "weekStart") DO UPDATE SET "xp" = "WeeklyXp"."xp" + EXCLUDED."xp"`;
    }
  }

  if (randomInt(REWARD_LUCKY_ODDS) === 0) {
    const awarded = await tx.$executeRaw`
      INSERT INTO "UserBadge" ("userId", "badgeId", "awardedAt")
      SELECT ${userId}, "id", ${now} FROM "Badge" WHERE "code" = 'LUCKY'
      ON CONFLICT DO NOTHING`;
    if (awarded > 0) {
      result.luckyBadge = true;
      await tx.reward.createMany({
        data: [{ userId, battleId, kind: 'LUCKY_BADGE', createdAt: now }],
        skipDuplicates: true,
      });
    }
  }
  return result;
}

/** Rewards not shown yet, optionally only those of one battle. */
export async function unseenRewards(userId: string, battleId?: string): Promise<RewardView[]> {
  const rows = await db.reward.findMany({
    where: { userId, seenAt: null, ...(battleId ? { battleId } : {}) },
    orderBy: { createdAt: 'asc' },
    take: 10,
  });
  return rows.map((row) => ({
    id: row.id,
    kind: row.kind,
    xp: row.xp,
    battleId: row.battleId,
    createdAt: row.createdAt.toISOString(),
  }));
}

export async function markRewardsSeen(userId: string, ids: string[]): Promise<void> {
  await db.reward.updateMany({
    where: { userId, id: { in: ids }, seenAt: null },
    data: { seenAt: new Date() },
  });
}
