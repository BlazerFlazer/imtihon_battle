import { z } from 'zod';
import { ApiError } from '@/lib/api/errors';
import { apiRoute, assertSameOrigin, clientIp, noStoreJson, readJson } from '@/lib/api/http';
import { enforceRateLimit, RATE_LIMITS } from '@/lib/api/rate-limit';
import { setWebSession } from '@/lib/auth/session';
import { loginWidgetPayloadSchema, verifyLoginWidget } from '@/lib/auth/telegram';
import { toSessionUser, upsertTelegramUser } from '@/lib/auth/users';
import { serverEnv } from '@/lib/env.server';

const bodySchema = z.object({ user: loginWidgetPayloadSchema });

/** Website sign-in: the page posts the object the Telegram Login Widget handed to `data-onauth`. */
export const POST = apiRoute(async (request) => {
  assertSameOrigin(request);
  await enforceRateLimit(`auth:${clientIp(request)}`, RATE_LIMITS.auth);
  const { user: payload } = await readJson(request, bodySchema);

  const result = verifyLoginWidget(payload, serverEnv().TELEGRAM_BOT_TOKEN);
  if (!result.ok) {
    throw new ApiError(
      401,
      result.reason === 'EXPIRED' ? 'TELEGRAM_AUTH_EXPIRED' : 'TELEGRAM_AUTH_INVALID',
    );
  }

  const user = await upsertTelegramUser(result.value);
  const response = noStoreJson({ user: toSessionUser(user) });
  await setWebSession(response, user);
  return response;
});
