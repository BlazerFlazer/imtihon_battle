import { z } from 'zod';
import { ApiError } from '@/lib/api/errors';
import { apiRoute, assertSameOrigin, noStoreJson, readJson } from '@/lib/api/http';
import { enforceRateLimit } from '@/lib/api/rate-limit';
import { requireUser } from '@/lib/auth/session';
import { submitAnswer } from '@/lib/practice/attempts';
import { answerIndexSchema, cuidSchema } from '@/lib/shared/schemas';

type Context = { params: Promise<{ attemptId: string }> };

const bodySchema = z.object({
  questionId: cuidSchema,
  /** null = the timer ran out. */
  selectedIndex: answerIndexSchema.nullable(),
  timeMs: z
    .number()
    .int()
    .min(0)
    .max(60 * 60 * 1000)
    .nullable()
    .default(null),
});

export const POST = apiRoute<Context>(async (request, { params }) => {
  assertSameOrigin(request);
  const user = await requireUser(request);
  const attemptId = cuidSchema.safeParse((await params).attemptId);
  if (!attemptId.success) throw new ApiError(404, 'NOT_FOUND');
  await enforceRateLimit(`practice-answer:${user.id}`, { limit: 60, windowSeconds: 60 });
  const body = await readJson(request, bodySchema);
  return noStoreJson(await submitAnswer(user, attemptId.data, body));
});
