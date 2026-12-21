import 'server-only';
import { unstable_cache } from 'next/cache';
import { db } from '@/lib/db';
import { nextTashkentMidnight } from '@/lib/shared/format';
import type { LiveNumbers } from '@/lib/shared/habits';

/** Open tabs ping once a minute (and every API call counts), so 3 minutes means "here now". */
export const ONLINE_WINDOW_MS = 3 * 60_000;

async function readLiveNumbers(): Promise<LiveNumbers> {
  const now = new Date();
  const todayStart = new Date(nextTashkentMidnight(now).getTime() - 24 * 3600_000);
  const [online, players] = await Promise.all([
    db.user.count({
      where: { isBanned: false, lastSeenAt: { gte: new Date(now.getTime() - ONLINE_WINDOW_MS) } },
    }),
    db.battleAnswer.findMany({
      where: { createdAt: { gte: todayStart } },
      distinct: ['userId'],
      select: { userId: true },
    }),
  ]);
  return { online, battlePlayersToday: players.length };
}

/** Shared by everyone for 20 seconds: the numbers move, the database is not asked per visit. */
export const liveNumbers = unstable_cache(readLiveNumbers, ['live-numbers'], { revalidate: 20 });
