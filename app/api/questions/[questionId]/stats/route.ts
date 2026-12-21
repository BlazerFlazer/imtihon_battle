import { ApiError } from '@/lib/api/errors';
import { apiRoute, noStoreJson } from '@/lib/api/http';
import { requireUser } from '@/lib/auth/session';
import { questionStats } from '@/lib/practice/question-stats';
import { cuidSchema } from '@/lib/shared/schemas';

type Context = { params: Promise<{ questionId: string }> };

/** How many people got this question right; asked for after the user's own answer. */
export const GET = apiRoute<Context>(async (request, { params }) => {
  await requireUser(request);
  const questionId = cuidSchema.safeParse((await params).questionId);
  if (!questionId.success) throw new ApiError(404, 'NOT_FOUND');
  return noStoreJson({ stats: await questionStats(questionId.data) });
});
