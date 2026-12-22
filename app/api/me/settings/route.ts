import { z } from 'zod';
import { apiRoute, assertSameOrigin, noStoreJson, readJson } from '@/lib/api/http';
import { enforceRateLimit } from '@/lib/api/rate-limit';
import { requireUser } from '@/lib/auth/session';
import { updateSettings } from '@/lib/profile/settings';
import { AVATAR_FRAMES, DAILY_GOAL_MAX, DAILY_GOAL_MIN } from '@/lib/shared/constants';
import { cuidSchema } from '@/lib/shared/schemas';

const bodySchema = z
  .object({
    dailyGoal: z.number().int().min(DAILY_GOAL_MIN).max(DAILY_GOAL_MAX),
    soundEnabled: z.boolean(),
    theme: z.enum(['SYSTEM', 'LIGHT', 'DARK']),
    notifyDailyQuestion: z.boolean(),
    notifyStreakReminder: z.boolean(),
    notifyRating: z.boolean(),
    preferredExamId: cuidSchema,
    /** "CODE" or "CODE:subjectId"; null clears it. */
    titleKey: z.string().max(80).nullable(),
    avatarFrame: z.enum(AVATAR_FRAMES).nullable(),
  })
  .partial();

/** Settings and profile choices; each field is optional and saved on its own. */
export const PATCH = apiRoute(async (request) => {
  assertSameOrigin(request);
  const user = await requireUser(request);
  await enforceRateLimit(`settings:${user.id}`, { limit: 60, windowSeconds: 3600 });
  const body = await readJson(request, bodySchema);
  return noStoreJson(await updateSettings(user, body));
});
