import { z } from 'zod';
import { apiRoute, assertSameOrigin, noStoreJson, readJson } from '@/lib/api/http';
import { enforceRateLimit } from '@/lib/api/rate-limit';
import { requireUser } from '@/lib/auth/session';
import { addOpponent, listFriends } from '@/lib/friends/service';

export const GET = apiRoute(async (request) => {
  const user = await requireUser(request);
  return noStoreJson({ friends: await listFriends(user) });
});

const bodySchema = z.object({ userId: z.string().min(1).max(40) });

/** Adds a battle opponent as a friend (mutual, one tap). */
export const POST = apiRoute(async (request) => {
  assertSameOrigin(request);
  const user = await requireUser(request);
  await enforceRateLimit(`friend-add:${user.id}`, { limit: 60, windowSeconds: 3600 });
  const { userId } = await readJson(request, bodySchema);
  await addOpponent(user, userId);
  return noStoreJson({ ok: true });
});
