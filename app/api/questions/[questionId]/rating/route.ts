import { z } from 'zod';
import { ApiError } from '@/lib/api/errors';
import { apiRoute, assertSameOrigin, noStoreJson, readJson } from '@/lib/api/http';
import { enforceRateLimit } from '@/lib/api/rate-limit';
import { requireUser } from '@/lib/auth/session';
import { rateQuestion } from '@/lib/practice/ratings';
import { cuidSchema } from '@/lib/shared/schemas';

type Context = { params: Promise<{ questionId: string }> };

const stars = z.number().int().min(1).max(5);
const bodySchema = z
  .object({ usefulness: stars.optional(), difficulty: stars.optional() })
  .refine((body) => body.usefulness !== undefined || body.difficulty !== undefined);

/** "Savol qanchalik foydali?": 1–5 stars after answering; changing it later overwrites. */
export const POST = apiRoute<Context>(async (request, { params }) => {
  assertSameOrigin(request);
  const user = await requireUser(request);
  const questionId = cuidSchema.safeParse((await params).questionId);
  if (!questionId.success) throw new ApiError(404, 'NOT_FOUND');
  await enforceRateLimit(`rating:${user.id}`, { limit: 120, windowSeconds: 3600 });
  const body = await readJson(request, bodySchema);
  return noStoreJson(await rateQuestion(user.id, questionId.data, body));
});
