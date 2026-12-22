import { apiRoute, noStoreJson } from '@/lib/api/http';
import { assertCron } from '@/lib/cron/broadcast';
import { sendFreshStart } from '@/lib/cron/jobs';

export const maxDuration = 60;

/** Vercel Cron, 05:00 UTC = 10:00 Tashkent; sends only on a Monday or on the 1st. */
export const GET = apiRoute(async (request) => {
  assertCron(request);
  return noStoreJson(await sendFreshStart());
});
