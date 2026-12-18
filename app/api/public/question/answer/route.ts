import {
  apiRoute,
  assertSameOrigin,
  clientIp,
  noStoreJson,
  readJson,
  requestLocale,
} from '@/lib/api/http';
import { enforceRateLimit, RATE_LIMITS } from '@/lib/api/rate-limit';
import { checkGuestAnswer } from '@/lib/landing/guest-question';
import { guestAnswerSchema } from '@/lib/shared/guest-question';

/** Checks the landing question on the server and only then reveals the right answer. */
export const POST = apiRoute(async (request) => {
  assertSameOrigin(request);
  await enforceRateLimit(`guest-q:${clientIp(request)}`, RATE_LIMITS.guestQuestion);
  const body = await readJson(request, guestAnswerSchema);
  return noStoreJson(await checkGuestAnswer(body.questionId, body.answer, requestLocale(request)));
});
