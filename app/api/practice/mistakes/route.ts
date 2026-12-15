import { z } from 'zod';
import { apiRoute, assertSameOrigin, noStoreJson, readJson } from '@/lib/api/http';
import { enforceRateLimit } from '@/lib/api/rate-limit';
import { requireUser } from '@/lib/auth/session';
import { isProActive } from '@/lib/auth/users';
import { getWeakTopics, startMistakesAttempt } from '@/lib/practice/mistakes';

/** Weak topics are shown to everyone; only the personal test itself is PRO. */
export const GET = apiRoute(async (request) => {
  const user = await requireUser(request);
  return noStoreJson({ isPro: isProActive(user), topics: await getWeakTopics(user.id) });
});

const bodySchema = z.object({ restart: z.boolean().default(false) });

export const POST = apiRoute(async (request) => {
  assertSameOrigin(request);
  const user = await requireUser(request);
  await enforceRateLimit(`practice-start:${user.id}`, { limit: 30, windowSeconds: 60 });
  const body = await readJson(request, bodySchema);
  const result = await startMistakesAttempt(user, body);
  return noStoreJson(result, { status: result.resumed ? 200 : 201 });
});
