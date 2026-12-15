import { z } from 'zod';
import { apiRoute, assertSameOrigin, noStoreJson, readJson } from '@/lib/api/http';
import { enforceRateLimit } from '@/lib/api/rate-limit';
import { requireUser } from '@/lib/auth/session';
import { createBattle } from '@/lib/battle/engine';
import {
  BATTLE_DEFAULT_QUESTIONS,
  BATTLE_MAX_QUESTIONS,
  BATTLE_MIN_QUESTIONS,
} from '@/lib/shared/constants';

const bodySchema = z.object({
  subjectId: z.string().min(1).max(40),
  topicId: z.string().min(1).max(40).nullable().default(null),
  questionCount: z
    .number()
    .int()
    .min(BATTLE_MIN_QUESTIONS)
    .max(BATTLE_MAX_QUESTIONS)
    .default(BATTLE_DEFAULT_QUESTIONS),
  hostPlays: z.boolean().default(true),
});

export const POST = apiRoute(async (request) => {
  assertSameOrigin(request);
  const user = await requireUser(request);
  await enforceRateLimit(`battle-create:${user.id}`, { limit: 10, windowSeconds: 3600 });
  const body = await readJson(request, bodySchema);
  return noStoreJson(await createBattle(user, body), { status: 201 });
});
