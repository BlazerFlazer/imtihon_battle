import { apiRoute, noStoreJson } from '@/lib/api/http';
import { requireUser } from '@/lib/auth/session';
import { getProfileOverview } from '@/lib/profile/stats';

export const GET = apiRoute(async (request) => {
  const user = await requireUser(request);
  return noStoreJson(await getProfileOverview(user));
});
