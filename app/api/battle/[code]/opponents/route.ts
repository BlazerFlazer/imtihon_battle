import { apiRoute, noStoreJson } from '@/lib/api/http';
import { requireUser } from '@/lib/auth/session';
import { battleCodeParam, type BattleRouteContext } from '@/lib/battle/http';
import { battleOpponents } from '@/lib/friends/service';

/** Other players of this battle, for one-tap friend adds on the results screen. */
export const GET = apiRoute<BattleRouteContext>(async (request, context) => {
  const user = await requireUser(request);
  const code = await battleCodeParam(context);
  return noStoreJson({ opponents: await battleOpponents(user, code) });
});
