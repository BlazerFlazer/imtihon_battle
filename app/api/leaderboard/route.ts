import { z } from 'zod';
import { apiRoute, noStoreJson } from '@/lib/api/http';
import { requireUser } from '@/lib/auth/session';
import { getRanking } from '@/lib/progress/leaderboard';
import { LEADERBOARD_PERIODS, LEADERBOARD_SCOPES } from '@/lib/shared/ranking';

const querySchema = z.object({
  period: z.enum(LEADERBOARD_PERIODS).catch('week'),
  scope: z.enum(LEADERBOARD_SCOPES).catch('global'),
});

export const GET = apiRoute(async (request) => {
  const user = await requireUser(request);
  const params = new URL(request.url).searchParams;
  const { period, scope } = querySchema.parse({
    period: params.get('period') ?? undefined,
    scope: params.get('scope') ?? undefined,
  });
  return noStoreJson(await getRanking(user, period, scope));
});
