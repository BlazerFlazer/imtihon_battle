import { apiRoute, assertSameOrigin } from '@/lib/api/http';
import { requireUser } from '@/lib/auth/session';

/**
 * Sent once a minute by a visible tab. requireUser itself marks the user as seen (throttled to
 * once a minute), which is what "Hozir onlayn" counts.
 */
export const POST = apiRoute(async (request) => {
  assertSameOrigin(request);
  await requireUser(request);
  return new Response(null, { status: 204 });
});
