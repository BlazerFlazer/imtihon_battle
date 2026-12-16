import { z } from 'zod';
import { ApiError } from '@/lib/api/errors';
import { apiRoute, clientIp, noStoreJson, readJson } from '@/lib/api/http';
import { enforceRateLimit, RATE_LIMITS } from '@/lib/api/rate-limit';
import { verifyInitData } from '@/lib/auth/telegram';
import { setMiniAppWebSession } from '@/lib/auth/session';
import { signSession } from '@/lib/auth/tokens';
import { toSessionUser, upsertTelegramUser } from '@/lib/auth/users';
import { serverEnv } from '@/lib/env.server';

const bodySchema = z.object({
  initData: z.string().min(1).max(4096),
  /** Also start a website session, so the Mini App can open the regular pages. */
  cookie: z.boolean().default(false),
});

/**
 * Mini App sign-in: the raw initData string is verified here and exchanged for a short-lived
 * bearer token. initDataUnsafe from the client is never read.
 */
export const POST = apiRoute(async (request) => {
  await enforceRateLimit(`auth:${clientIp(request)}`, RATE_LIMITS.auth);
  const { initData, cookie } = await readJson(request, bodySchema);

  const result = verifyInitData(initData, serverEnv().TELEGRAM_BOT_TOKEN);
  if (!result.ok) {
    throw new ApiError(
      401,
      result.reason === 'EXPIRED' ? 'TELEGRAM_AUTH_EXPIRED' : 'TELEGRAM_AUTH_INVALID',
    );
  }

  const user = await upsertTelegramUser(result.value.user);
  const { token, expiresAt } = await signSession({ userId: user.id, role: user.role, kind: 'tma' });
  const response = noStoreJson({
    token,
    expiresAt: expiresAt.toISOString(),
    user: toSessionUser(user),
    startParam: result.value.startParam,
  });
  if (cookie) await setMiniAppWebSession(response, user);
  return response;
});
