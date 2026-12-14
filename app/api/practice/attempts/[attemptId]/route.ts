import { ApiError } from '@/lib/api/errors';
import { apiRoute, noStoreJson } from '@/lib/api/http';
import { requireUser } from '@/lib/auth/session';
import { getAttemptState } from '@/lib/practice/attempts';
import { cuidSchema } from '@/lib/shared/schemas';

type Context = { params: Promise<{ attemptId: string }> };

export const GET = apiRoute<Context>(async (request, { params }) => {
  const user = await requireUser(request);
  const attemptId = cuidSchema.safeParse((await params).attemptId);
  if (!attemptId.success) throw new ApiError(404, 'NOT_FOUND');
  return noStoreJson(await getAttemptState(user, attemptId.data));
});
