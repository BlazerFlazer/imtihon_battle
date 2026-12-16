import { apiRoute, noStoreJson } from '@/lib/api/http';
import { requireUser } from '@/lib/auth/session';
import { getInviteLinks } from '@/lib/friends/service';

/** The signed-in user's personal invite links (the code is created on first request). */
export const GET = apiRoute(async (request) => {
  const user = await requireUser(request);
  return noStoreJson(await getInviteLinks(user));
});
