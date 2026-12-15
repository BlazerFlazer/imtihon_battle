import { z } from 'zod';
import { apiRoute, assertSameOrigin, noStoreJson, readJson } from '@/lib/api/http';
import { enforceRateLimit } from '@/lib/api/rate-limit';
import { requireUser } from '@/lib/auth/session';
import { submitBattleAnswer } from '@/lib/battle/engine';
import { battleCodeParam, type BattleRouteContext } from '@/lib/battle/http';
import { ANSWER_OPTION_COUNT, BATTLE_MAX_QUESTIONS } from '@/lib/shared/constants';

const bodySchema = z.object({
  index: z
    .number()
    .int()
    .min(0)
    .max(BATTLE_MAX_QUESTIONS - 1),
  selectedIndex: z
    .number()
    .int()
    .min(0)
    .max(ANSWER_OPTION_COUNT - 1),
});

/** Accepted or refused; whether it was right is only announced in question_ended. */
export const POST = apiRoute<BattleRouteContext>(async (request, context) => {
  const receivedAt = new Date();
  assertSameOrigin(request);
  const user = await requireUser(request);
  const code = await battleCodeParam(context);
  await enforceRateLimit(`battle-answer:${user.id}`, { limit: 60, windowSeconds: 60 });
  const body = await readJson(request, bodySchema);
  return noStoreJson(await submitBattleAnswer(user, code, body, receivedAt));
});
