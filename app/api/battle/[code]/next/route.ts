import { z } from 'zod';
import { apiRoute, assertSameOrigin, noStoreJson, readJson } from '@/lib/api/http';
import { enforceRateLimit } from '@/lib/api/rate-limit';
import { requireUser } from '@/lib/auth/session';
import { advanceBattle } from '@/lib/battle/engine';
import { battleCodeParam, type BattleRouteContext } from '@/lib/battle/http';
import { BATTLE_MAX_QUESTIONS } from '@/lib/shared/constants';

const bodySchema = z.object({
  index: z
    .number()
    .int()
    .min(0)
    .max(BATTLE_MAX_QUESTIONS - 1),
  from: z.enum(['question', 'reveal']),
});

/** End the current question (after its deadline) or move on; the server checks the timing. */
export const POST = apiRoute<BattleRouteContext>(async (request, context) => {
  assertSameOrigin(request);
  const user = await requireUser(request);
  const code = await battleCodeParam(context);
  await enforceRateLimit(`battle-next:${user.id}`, { limit: 120, windowSeconds: 60 });
  const { index, from } = await readJson(request, bodySchema);
  await advanceBattle(user, code, index, from);
  return noStoreJson({ ok: true });
});
