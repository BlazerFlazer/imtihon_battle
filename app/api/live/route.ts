import { apiRoute, noStoreJson } from '@/lib/api/http';
import { requireUser } from '@/lib/auth/session';
import { liveNumbers } from '@/lib/progress/live';

/** The dashboard's live numbers, refreshed by the page every minute. */
export const GET = apiRoute(async (request) => {
  await requireUser(request);
  return noStoreJson(await liveNumbers());
});
