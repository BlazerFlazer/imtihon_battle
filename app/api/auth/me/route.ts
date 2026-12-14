import { apiRoute, noStoreJson } from '@/lib/api/http';
import { requireUser } from '@/lib/auth/session';
import { toSessionUser } from '@/lib/auth/users';

/** Current user for either client (cookie on the website, bearer token in the Mini App). */
export const GET = apiRoute(async (request) => {
  const user = await requireUser(request);
  return noStoreJson({ user: toSessionUser(user) });
});
