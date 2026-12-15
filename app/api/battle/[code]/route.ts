import { apiRoute, noStoreJson } from '@/lib/api/http';
import { requireUser } from '@/lib/auth/session';
import { getBattleSnapshot } from '@/lib/battle/engine';
import { battleCodeParam, type BattleRouteContext } from '@/lib/battle/http';

/** Full state; clients load it on open and after every reconnect. */
export const GET = apiRoute<BattleRouteContext>(async (request, context) => {
  const user = await requireUser(request);
  return noStoreJson(await getBattleSnapshot(user, await battleCodeParam(context)));
});
