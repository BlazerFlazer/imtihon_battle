import { apiRoute, assertSameOrigin, noStoreJson } from '@/lib/api/http';
import { enforceRateLimit } from '@/lib/api/rate-limit';
import { requireUser } from '@/lib/auth/session';
import { startBattle } from '@/lib/battle/engine';
import { battleCodeParam, type BattleRouteContext } from '@/lib/battle/http';

export const POST = apiRoute<BattleRouteContext>(async (request, context) => {
  assertSameOrigin(request);
  const user = await requireUser(request);
  const code = await battleCodeParam(context);
  await enforceRateLimit(`battle-start:${user.id}`, { limit: 10, windowSeconds: 60 });
  await startBattle(user, code);
  return noStoreJson({ ok: true });
});
