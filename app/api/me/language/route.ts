import { z } from 'zod';
import { apiRoute, assertSameOrigin, noStoreJson, readJson } from '@/lib/api/http';
import { enforceRateLimit } from '@/lib/api/rate-limit';
import { requireUser } from '@/lib/auth/session';
import { db } from '@/lib/db';
import { LOCALES } from '@/lib/shared/constants';

const bodySchema = z.object({ language: z.enum(LOCALES) });

/** Saves the language picked in the switcher: the bot and the Mini App then speak it too. */
export const PATCH = apiRoute(async (request) => {
  assertSameOrigin(request);
  const user = await requireUser(request);
  await enforceRateLimit(`language:${user.id}`, { limit: 30, windowSeconds: 3600 });
  const { language } = await readJson(request, bodySchema);
  if (language !== user.language) {
    await db.user.update({ where: { id: user.id }, data: { language } });
  }
  return noStoreJson({ language });
});
