import { apiRoute, noStoreJson } from '@/lib/api/http';
import { requireUser } from '@/lib/auth/session';
import { giftAvailable } from '@/lib/progress/gift';
import { listTitles } from '@/lib/progress/titles';

/**
 * What is waiting to be shown once: an unopened newcomer gift and titles whose stamp (or, for
 * a streak title, the full-screen milestone) has not been seen yet.
 */
export const GET = apiRoute(async (request) => {
  const user = await requireUser(request);
  const [gift, titles] = await Promise.all([giftAvailable(user), listTitles(user.id)]);
  return noStoreJson({
    gift,
    titles: titles.filter((title) => !title.seen),
  });
});
