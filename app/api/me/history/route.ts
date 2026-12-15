import { z } from 'zod';
import { ApiError } from '@/lib/api/errors';
import { apiRoute, noStoreJson } from '@/lib/api/http';
import { requireUser } from '@/lib/auth/session';
import { getBattleHistory, getTestHistory } from '@/lib/profile/stats';
import { HISTORY_TYPES } from '@/lib/shared/profile';
import { cuidSchema } from '@/lib/shared/schemas';

const querySchema = z.object({
  type: z.enum(HISTORY_TYPES).default('tests'),
  cursor: cuidSchema.optional(),
});

/** Paginated history of finished tests or battles (cursor = last item id). */
export const GET = apiRoute(async (request) => {
  const user = await requireUser(request);
  const params = new URL(request.url).searchParams;
  const query = querySchema.safeParse({
    type: params.get('type') ?? undefined,
    cursor: params.get('cursor') ?? undefined,
  });
  if (!query.success) throw new ApiError(400, 'BAD_REQUEST');
  const { type, cursor } = query.data;
  return noStoreJson(
    type === 'tests'
      ? await getTestHistory(user.id, cursor)
      : await getBattleHistory(user.id, cursor),
  );
});
