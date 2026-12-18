import { ApiError } from '@/lib/api/errors';
import { apiRoute, assertSameOrigin, clientIp, noStoreJson } from '@/lib/api/http';
import { enforceRateLimit } from '@/lib/api/rate-limit';
import { sessionCookieOptions } from '@/lib/auth/cookies';
import {
  LOGIN_REQUEST_COOKIE,
  LOGIN_REQUEST_TTL_SECONDS,
  LOGIN_START_PREFIX,
} from '@/lib/auth/login-code';
import { startLoginRequest } from '@/lib/auth/login-code-service';

export interface BotCodeStartResponse {
  /** The bot link that sends this browser's code. */
  link: string;
}

/** "Get a code in the bot": opens a login request for this browser (its secret goes in a cookie). */
export const POST = apiRoute(async (request) => {
  assertSameOrigin(request);
  await enforceRateLimit(`auth-code-start:${clientIp(request)}`, {
    limit: 10,
    windowSeconds: 600,
  });
  const bot = process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME?.trim();
  if (!bot) throw new ApiError(503, 'SERVER_MISCONFIGURED');

  const { id, cookieValue } = await startLoginRequest();
  const response = noStoreJson<BotCodeStartResponse>({
    link: `https://t.me/${bot}?start=${LOGIN_START_PREFIX}${id}`,
  });
  response.cookies.set(
    LOGIN_REQUEST_COOKIE,
    cookieValue,
    sessionCookieOptions(LOGIN_REQUEST_TTL_SECONDS),
  );
  return response;
});
