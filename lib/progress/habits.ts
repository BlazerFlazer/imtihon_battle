import 'server-only';
import { db, type OnboardingStepKind, type Prisma } from '@/lib/db';
import { tashkentDateKey } from '@/lib/shared/format';
import type { DailyGoalView, OnboardingView } from '@/lib/shared/habits';
import { ONBOARDING_STEPS } from '@/lib/shared/habits';

type Tx = Prisma.TransactionClient;
type Client = Tx | typeof db;

/**
 * Counts `by` answered questions towards today's goal. The target is fixed for the day when
 * the first question is counted. `reachedNow` is true only for the answer that reached it.
 */
export async function bumpDailyGoal(
  tx: Tx,
  userId: string,
  now: Date,
  target: number,
  by = 1,
): Promise<DailyGoalView & { reachedNow: boolean }> {
  const day = tashkentDateKey(now);
  const rows = await tx.$queryRaw<{ target: number; progress: number; reachedAt: Date | null }[]>`
    INSERT INTO "DailyGoal" ("userId", "date", "target", "progress")
    VALUES (${userId}, ${day}::date, ${target}, ${by})
    ON CONFLICT ("userId", "date") DO UPDATE SET "progress" = "DailyGoal"."progress" + ${by}
    RETURNING "target", "progress", "reachedAt"`;
  const row = rows[0]!;
  let reachedNow = false;
  if (row.progress >= row.target && row.reachedAt === null) {
    // Only one racing answer wins the "reached" moment.
    reachedNow =
      (await tx.$executeRaw`
        UPDATE "DailyGoal" SET "reachedAt" = ${now}
        WHERE "userId" = ${userId} AND "date" = ${day}::date AND "reachedAt" IS NULL`) > 0;
  }
  return {
    target: row.target,
    progress: row.progress,
    reached: row.progress >= row.target,
    reachedNow,
  };
}

/** Today's goal as it stands (nothing answered yet = progress 0 towards the user's goal). */
export async function getDailyGoal(
  user: { id: string; dailyGoal: number },
  now = new Date(),
): Promise<DailyGoalView> {
  const row = await db.dailyGoal.findUnique({
    where: {
      userId_date: { userId: user.id, date: new Date(`${tashkentDateKey(now)}T00:00:00Z`) },
    },
    select: { target: true, progress: true },
  });
  const target = row?.target ?? user.dailyGoal;
  const progress = row?.progress ?? 0;
  return { target, progress, reached: progress >= target };
}

/** Changing the goal also moves today's target, so the bar matches what the user just chose. */
export async function setDailyGoal(userId: string, goal: number, now = new Date()) {
  const date = new Date(`${tashkentDateKey(now)}T00:00:00Z`);
  await db.$transaction([
    db.user.update({ where: { id: userId }, data: { dailyGoal: goal } }),
    db.dailyGoal.updateMany({ where: { userId, date, reachedAt: null }, data: { target: goal } }),
  ]);
}

/** Records a step the user has just done; repeated calls change nothing. */
export async function completeOnboardingStep(
  client: Client,
  userId: string,
  step: OnboardingStepKind,
): Promise<void> {
  await client.onboardingStep.createMany({ data: [{ userId, step }], skipDuplicates: true });
}

export async function getOnboarding(userId: string): Promise<OnboardingView> {
  const rows = await db.onboardingStep.findMany({ where: { userId }, select: { step: true } });
  const done = new Set(rows.map((row) => row.step));
  return {
    steps: ONBOARDING_STEPS.map((step) => ({ step, done: done.has(step) })),
    doneCount: ONBOARDING_STEPS.filter((step) => done.has(step)).length,
    total: ONBOARDING_STEPS.length,
  };
}
