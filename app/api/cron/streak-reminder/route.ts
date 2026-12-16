import { apiRoute, noStoreJson } from '@/lib/api/http';
import { assertCron } from '@/lib/cron/broadcast';
import { sendStreakReminders } from '@/lib/cron/jobs';

export const maxDuration = 60;

/** Vercel Cron, 15:00 UTC = 20:00 Tashkent. */
export const GET = apiRoute(async (request) => {
  assertCron(request);
  return noStoreJson(await sendStreakReminders());
});
