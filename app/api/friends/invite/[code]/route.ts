import { apiRoute, assertSameOrigin, noStoreJson } from '@/lib/api/http';
import { enforceRateLimit } from '@/lib/api/rate-limit';
import { requireUser } from '@/lib/auth/session';
import { acceptInvite } from '@/lib/friends/service';

interface Context {
  params: Promise<{ code: string }>;
}

/** Accepts a friend invite: both users become friends. */
export const POST = apiRoute<Context>(async (request, context) => {
  assertSameOrigin(request);
  const user = await requireUser(request);
  await enforceRateLimit(`friend-invite:${user.id}`, { limit: 30, windowSeconds: 3600 });
  const { code } = await context.params;
  return noStoreJson({ inviter: await acceptInvite(user, code.toLowerCase()) });
});
