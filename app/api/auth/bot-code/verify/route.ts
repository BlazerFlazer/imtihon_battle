import { z } from 'zod';
import { ApiError } from '@/lib/api/errors';
import { apiRoute, assertSameOrigin, clientIp, noStoreJson, readJson } from '@/lib/api/http';
import { enforceRateLimit } from '@/lib/api/rate-limit';
import { sessionCookieOptions } from '@/lib/auth/cookies';
import { LOGIN_REQUEST_COOKIE } from '@/lib/auth/login-code';
import { redeemLoginCode } from '@/lib/auth/login-code-service';
import { setWebSession } from '@/lib/auth/session';
import { toSessionUser } from '@/lib/auth/users';
import { db } from '@/lib/db';

const bodySchema = z.object({ code: z.string().regex(/^\d{6}$/) });

const failures = {
  WRONG: () => new ApiError(400, 'LOGIN_CODE_WRONG'),
  EXPIRED: () => new ApiError(410, 'LOGIN_CODE_EXPIRED'),
  TOO_MANY: () => new ApiError(429, 'LOGIN_CODE_TOO_MANY'),
} as const;

/** The code from the bot, typed in the browser that asked for it: signs that browser in. */
export const POST = apiRoute(async (request) => {
  assertSameOrigin(request);
  await enforceRateLimit(`auth-code:${clientIp(request)}`, { limit: 20, windowSeconds: 600 });
  const { code } = await readJson(request, bodySchema);

  const result = await redeemLoginCode(request.cookies.get(LOGIN_REQUEST_COOKIE)?.value, code);
  if (!result.ok) throw failures[result.reason]();

  const user = await db.user.findUnique({ where: { id: result.userId } });
  if (!user) throw failures.EXPIRED();
  if (user.isBanned) throw new ApiError(403, 'BANNED');

  const response = noStoreJson({ user: toSessionUser(user) });
  await setWebSession(response, user);
  response.cookies.set(LOGIN_REQUEST_COOKIE, '', sessionCookieOptions(0));
  return response;
});
