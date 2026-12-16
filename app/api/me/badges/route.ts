import { z } from 'zod';
import { apiRoute, assertSameOrigin, noStoreJson, readJson } from '@/lib/api/http';
import { requireUser } from '@/lib/auth/session';
import { markBadgesSeen, unseenBadges } from '@/lib/progress/achievements';
import { BADGE_CODES } from '@/lib/shared/ranking';

/** Badges earned but not celebrated yet. */
export const GET = apiRoute(async (request) => {
  const user = await requireUser(request);
  return noStoreJson({ badges: await unseenBadges(user.id) });
});

const bodySchema = z.object({ codes: z.array(z.enum(BADGE_CODES)).min(1).max(BADGE_CODES.length) });

/** Marks badges as seen once the celebration was shown. */
export const POST = apiRoute(async (request) => {
  assertSameOrigin(request);
  const user = await requireUser(request);
  const { codes } = await readJson(request, bodySchema);
  await markBadgesSeen(user.id, codes);
  return noStoreJson({ ok: true });
});
