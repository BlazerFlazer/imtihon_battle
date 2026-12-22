import { apiRoute, assertSameOrigin, noStoreJson } from '@/lib/api/http';
import { enforceRateLimit } from '@/lib/api/rate-limit';
import { requireUser } from '@/lib/auth/session';
import { claimGift } from '@/lib/progress/gift';

/** Opens the newcomer gift (3 days of PRO, once per account). */
export const POST = apiRoute(async (request) => {
  assertSameOrigin(request);
  const user = await requireUser(request);
  await enforceRateLimit(`gift:${user.id}`, { limit: 5, windowSeconds: 60 });
  return noStoreJson(await claimGift(user));
});
