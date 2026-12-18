import { apiRoute, clientIp, noStoreJson, requestLocale } from '@/lib/api/http';
import { ApiError } from '@/lib/api/errors';
import { enforceRateLimit, RATE_LIMITS } from '@/lib/api/rate-limit';
import { pickGuestQuestion } from '@/lib/landing/guest-question';

/** A random free question for the landing page. No sign-in; limited per IP. No answer inside. */
export const GET = apiRoute(async (request) => {
  await enforceRateLimit(`guest-q:${clientIp(request)}`, RATE_LIMITS.guestQuestion);
  const exclude = request.nextUrl.searchParams.get('exclude')?.slice(0, 64) || undefined;
  const question = await pickGuestQuestion(requestLocale(request), exclude);
  if (!question) throw new ApiError(404, 'NOT_FOUND');
  return noStoreJson(question);
});
