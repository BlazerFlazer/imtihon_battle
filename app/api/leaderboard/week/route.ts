import { z } from 'zod';
import { ApiError } from '@/lib/api/errors';
import { apiRoute, noStoreJson } from '@/lib/api/http';
import { enforceRateLimit } from '@/lib/api/rate-limit';
import { requireUser } from '@/lib/auth/session';
import { weekActivity } from '@/lib/progress/leaderboard';

const querySchema = z.object({ user: z.string().min(1).max(40) });

/** GET ?user=<id>: that player's correct answers per day this week, for a ranking row's chart. */
export const GET = apiRoute(async (request) => {
  const viewer = await requireUser(request);
  await enforceRateLimit(`week-spark:${viewer.id}`, { limit: 120, windowSeconds: 60 });
  const query = querySchema.safeParse({
    user: new URL(request.url).searchParams.get('user') ?? undefined,
  });
  if (!query.success) throw new ApiError(400, 'BAD_REQUEST');
  return noStoreJson({ days: await weekActivity(query.data.user) });
});
