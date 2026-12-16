import { apiRoute, assertSameOrigin, noStoreJson } from '@/lib/api/http';
import { requireUser } from '@/lib/auth/session';
import { removeFriend } from '@/lib/friends/service';

interface Context {
  params: Promise<{ userId: string }>;
}

export const DELETE = apiRoute<Context>(async (request, context) => {
  assertSameOrigin(request);
  const user = await requireUser(request);
  const { userId } = await context.params;
  await removeFriend(user, userId.slice(0, 40));
  return noStoreJson({ ok: true });
});
