import { apiRoute, noStoreJson } from '@/lib/api/http';
import { assertCron } from '@/lib/cron/broadcast';
import { sendDailyQuestion } from '@/lib/cron/jobs';

export const maxDuration = 60;

/** Vercel Cron, 04:00 UTC = 09:00 Tashkent. */
export const GET = apiRoute(async (request) => {
  assertCron(request);
  return noStoreJson(await sendDailyQuestion());
});
