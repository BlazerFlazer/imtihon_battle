import { apiRoute, assertSameOrigin, noStoreJson } from '@/lib/api/http';
import { enforceRateLimit } from '@/lib/api/rate-limit';
import { requireUser } from '@/lib/auth/session';
import { rematchBattle } from '@/lib/battle/engine';
import { battleCodeParam, type BattleRouteContext } from '@/lib/battle/http';

/** "Meni yeng!": opens (or reopens) a live room with this battle's questions. */
export const POST = apiRoute<BattleRouteContext>(async (request, context) => {
  assertSameOrigin(request);
  const user = await requireUser(request);
  const code = await battleCodeParam(context);
  await enforceRateLimit(`battle-rematch:${user.id}`, { limit: 10, windowSeconds: 60 });
  return noStoreJson(await rematchBattle(user, code), { status: 201 });
});
