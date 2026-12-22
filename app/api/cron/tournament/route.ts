import { apiRoute, noStoreJson } from '@/lib/api/http';
import { assertCron } from '@/lib/cron/broadcast';
import { sendTournamentReminders } from '@/lib/cron/jobs';

export const maxDuration = 60;

/** Vercel Cron, Sunday 16:00 UTC = 21:00 Tashkent, three hours before the weekly ranking closes. */
export const GET = apiRoute(async (request) => {
  assertCron(request);
  return noStoreJson(await sendTournamentReminders());
});
