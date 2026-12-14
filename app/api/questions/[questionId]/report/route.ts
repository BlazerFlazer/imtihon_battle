import { z } from 'zod';
import { db } from '@/lib/db';
import { ApiError } from '@/lib/api/errors';
import { apiRoute, assertSameOrigin, noStoreJson, readJson } from '@/lib/api/http';
import { enforceRateLimit } from '@/lib/api/rate-limit';
import { requireUser } from '@/lib/auth/session';
import { REPORT_REASONS } from '@/lib/shared/practice';
import { cuidSchema } from '@/lib/shared/schemas';

type Context = { params: Promise<{ questionId: string }> };

const bodySchema = z.object({
  reason: z.enum(REPORT_REASONS),
  message: z
    .string()
    .trim()
    .max(1000)
    .transform((value) => value || null)
    .nullable()
    .default(null),
});

/** "Report a problem with this question": stored for the admin panel. */
export const POST = apiRoute<Context>(async (request, { params }) => {
  assertSameOrigin(request);
  const user = await requireUser(request);
  const questionId = cuidSchema.safeParse((await params).questionId);
  if (!questionId.success) throw new ApiError(404, 'NOT_FOUND');
  await enforceRateLimit(`report:${user.id}`, { limit: 10, windowSeconds: 3600 });
  const body = await readJson(request, bodySchema);

  const question = await db.question.findUnique({
    where: { id: questionId.data },
    select: { id: true },
  });
  if (!question) throw new ApiError(404, 'NOT_FOUND');

  // One open report per user and question; a second submit updates it instead of piling up.
  const open = await db.questionReport.findFirst({
    where: { questionId: question.id, userId: user.id, status: 'OPEN' },
    select: { id: true },
  });
  if (open) {
    await db.questionReport.update({ where: { id: open.id }, data: body });
  } else {
    await db.questionReport.create({ data: { questionId: question.id, userId: user.id, ...body } });
  }
  return noStoreJson({ ok: true }, { status: open ? 200 : 201 });
});
