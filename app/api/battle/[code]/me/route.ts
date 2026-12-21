import { apiRoute, noStoreJson } from '@/lib/api/http';
import { requireUser } from '@/lib/auth/session';
import { battleCodeParam, type BattleRouteContext } from '@/lib/battle/http';
import { getMyBattleSummary } from '@/lib/battle/summary';

/** My best moments and surprise rewards in a finished battle, for the final screen. */
export const GET = apiRoute<BattleRouteContext>(async (request, context) => {
  const user = await requireUser(request);
  return noStoreJson(await getMyBattleSummary(user, await battleCodeParam(context)));
});
