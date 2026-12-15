import { ApiError, notFound } from '@/lib/api/errors';
import { apiRoute, noStoreJson } from '@/lib/api/http';
import { requireUser } from '@/lib/auth/session';
import { db } from '@/lib/db';
import { battleCodeParam, type BattleRouteContext } from '@/lib/battle/http';
import { signRealtimeToken } from '@/lib/battle/realtime';

/** A token for this battle's private Realtime channel (receive + presence only). */
export const GET = apiRoute<BattleRouteContext>(async (request, context) => {
  const user = await requireUser(request);
  const code = await battleCodeParam(context);
  const battle = await db.battle.findUnique({ where: { code }, select: { id: true } });
  if (!battle) throw notFound();
  const token = await signRealtimeToken(user.id, code);
  if (!token) throw new ApiError(404, 'NOT_FOUND', 'Realtime is not configured');
  return noStoreJson(token);
});
