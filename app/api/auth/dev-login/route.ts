import { z } from 'zod';
import { db } from '@/lib/db';
import { ApiError } from '@/lib/api/errors';
import { apiRoute, assertSameOrigin, noStoreJson, readJson } from '@/lib/api/http';
import { setWebSession } from '@/lib/auth/session';
import { toSessionUser } from '@/lib/auth/users';
import { isDevLoginEnabled } from '@/lib/env.server';

const bodySchema = z.object({ telegramId: z.string().regex(/^\d{1,20}$/) });

/**
 * Local development only (NODE_ENV=development and DEV_LOGIN=1): sign in as an existing user,
 * because Telegram's Login Widget does not work on localhost. Answers 404 everywhere else.
 */
export const POST = apiRoute(async (request) => {
  if (!isDevLoginEnabled()) throw new ApiError(404, 'NOT_FOUND');
  assertSameOrigin(request);
  const { telegramId } = await readJson(request, bodySchema);

  const user = await db.user.findUnique({ where: { telegramId: BigInt(telegramId) } });
  if (!user) throw new ApiError(404, 'NOT_FOUND');
  if (user.isBanned) throw new ApiError(403, 'BANNED');

  const response = noStoreJson({ user: toSessionUser(user) });
  await setWebSession(response, user);
  return response;
});
