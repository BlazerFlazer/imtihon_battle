import { z } from 'zod';
import { apiRoute, assertSameOrigin, noStoreJson, readJson } from '@/lib/api/http';
import { enforceRateLimit } from '@/lib/api/rate-limit';
import { requireUser } from '@/lib/auth/session';
import { startTopicAttempt } from '@/lib/practice/attempts';
import { startWeeklyAttempt } from '@/lib/practice/weekly';
import { cuidSchema } from '@/lib/shared/schemas';

const topicSchema = z.object({
  topicId: cuidSchema,
  timerEnabled: z.boolean().default(false),
  /** false: continue an unfinished test of this topic if there is one. */
  restart: z.boolean().default(false),
});
/** "Haftaning eng qiyin savoli": the server picks the question. */
const weeklySchema = z.object({ weekly: z.literal(true) });
const bodySchema = z.union([weeklySchema, topicSchema]);

export const POST = apiRoute(async (request) => {
  assertSameOrigin(request);
  const user = await requireUser(request);
  await enforceRateLimit(`practice-start:${user.id}`, { limit: 30, windowSeconds: 60 });
  const body = await readJson(request, bodySchema);
  const result =
    'weekly' in body
      ? await startWeeklyAttempt(user)
      : await startTopicAttempt(user, body.topicId, body);
  return noStoreJson(result, { status: result.resumed ? 200 : 201 });
});
