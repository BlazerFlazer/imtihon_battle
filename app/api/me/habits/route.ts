import { z } from 'zod';
import { apiRoute, assertSameOrigin, noStoreJson, readJson } from '@/lib/api/http';
import { requireUser } from '@/lib/auth/session';
import { getHabits } from '@/lib/progress/habits-view';
import { markRewardsSeen } from '@/lib/progress/rewards';
import { markTitlesSeen } from '@/lib/progress/titles';
import { cuidSchema } from '@/lib/shared/schemas';

/** Streak, freeze, daily goal, onboarding, unseen rewards and titles: one read for the UI. */
export const GET = apiRoute(async (request) => {
  const user = await requireUser(request);
  return noStoreJson(await getHabits(user));
});

const seenSchema = z.object({
  rewardIds: z.array(cuidSchema).max(20).default([]),
  titles: z.boolean().default(false),
});

/** Marks reward cards and title stamps as shown, so each appears once. */
export const POST = apiRoute(async (request) => {
  assertSameOrigin(request);
  const user = await requireUser(request);
  const { rewardIds, titles } = await readJson(request, seenSchema);
  await Promise.all([
    rewardIds.length ? markRewardsSeen(user.id, rewardIds) : null,
    titles ? markTitlesSeen(user.id) : null,
  ]);
  return noStoreJson({ ok: true });
});
