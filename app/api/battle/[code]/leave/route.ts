import { apiRoute, assertSameOrigin, noStoreJson } from '@/lib/api/http';
import { enforceRateLimit } from '@/lib/api/rate-limit';
import { requireUser } from '@/lib/auth/session';
import { leaveBattle } from '@/lib/battle/engine';
import { battleCodeParam, type BattleRouteContext } from '@/lib/battle/http';

export const POST = apiRoute<BattleRouteContext>(async (request, context) => {
  assertSameOrigin(request);
  const user = await requireUser(request);
  const code = await battleCodeParam(context);
  await enforceRateLimit(`battle-leave:${user.id}`, { limit: 30, windowSeconds: 60 });
  await leaveBattle(user, code);
  return noStoreJson({ ok: true });
});
