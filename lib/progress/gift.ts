import 'server-only';
import { ApiError } from '@/lib/api/errors';
import { db, type User } from '@/lib/db';
import { NEWCOMER_GIFT_PRO_DAYS } from '@/lib/shared/constants';

const DAY_MS = 86_400_000;

/**
 * The newcomer gift: once the first test is finished, 3 days of PRO with no conditions. No card,
 * no payment, nothing renews: PRO simply ends with those days, or extends a running PRO.
 */
export async function giftAvailable(user: Pick<User, 'id' | 'giftClaimedAt'>): Promise<boolean> {
  if (user.giftClaimedAt) return false;
  const finished = await db.testAttempt.findFirst({
    where: { userId: user.id, finishedAt: { not: null } },
    select: { id: true },
  });
  return finished !== null;
}

/** Opens the gift: PRO until three days from now, or three days past a PRO that is running. */
export async function claimGift(user: User, now = new Date()): Promise<{ proUntil: string }> {
  if (!(await giftAvailable(user))) throw new ApiError(409, 'GIFT_NOT_AVAILABLE');
  return db.$transaction(async (tx) => {
    // Row lock: a payment approved at this very moment extends PRO before or after, never lost.
    await tx.$queryRaw`SELECT "id" FROM "User" WHERE "id" = ${user.id} FOR UPDATE`;
    const fresh = await tx.user.findUniqueOrThrow({
      where: { id: user.id },
      select: { proUntil: true, giftClaimedAt: true },
    });
    if (fresh.giftClaimedAt) throw new ApiError(409, 'GIFT_NOT_AVAILABLE');
    const from = fresh.proUntil && fresh.proUntil > now ? fresh.proUntil : now;
    const proUntil = new Date(from.getTime() + NEWCOMER_GIFT_PRO_DAYS * DAY_MS);
    // Guarded on giftClaimedAt: two taps at once open one gift.
    const opened = await tx.user.updateMany({
      where: { id: user.id, giftClaimedAt: null },
      data: { giftClaimedAt: now, proUntil },
    });
    if (opened.count === 0) throw new ApiError(409, 'GIFT_NOT_AVAILABLE');
    return { proUntil: proUntil.toISOString() };
  });
}
