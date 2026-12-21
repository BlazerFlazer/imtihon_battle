-- CreateEnum
CREATE TYPE "ThemePreference" AS ENUM ('SYSTEM', 'LIGHT', 'DARK');

-- CreateEnum
CREATE TYPE "RewardKind" AS ENUM ('BONUS_XP', 'LUCKY_BADGE');

-- CreateEnum
CREATE TYPE "OnboardingStepKind" AS ENUM ('SIGNED_IN', 'EXAM_CHOSEN', 'FIRST_TEST', 'FIRST_BATTLE', 'FRIEND_INVITED');

-- AlterTable
ALTER TABLE "Battle" ADD COLUMN     "customBattleId" TEXT,
ADD COLUMN     "questionTimeMs" INTEGER NOT NULL DEFAULT 15000,
ADD COLUMN     "sourceBattleId" TEXT,
ADD COLUMN     "title" TEXT;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "avatarFrame" TEXT,
ADD COLUMN     "dailyGoal" INTEGER NOT NULL DEFAULT 10,
ADD COLUMN     "giftClaimedAt" TIMESTAMP(3),
ADD COLUMN     "preferredExamId" TEXT,
ADD COLUMN     "soundEnabled" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "theme" "ThemePreference" NOT NULL DEFAULT 'SYSTEM',
ADD COLUMN     "titleCode" TEXT,
ALTER COLUMN "notifyDailyQuestion" SET DEFAULT true;

-- CreateTable
CREATE TABLE "StreakFreeze" (
    "userId" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "weekStart" DATE NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "StreakFreeze_pkey" PRIMARY KEY ("userId","date")
);

-- CreateTable
CREATE TABLE "DailyGoal" (
    "userId" TEXT NOT NULL,
    "date" DATE NOT NULL,
    "target" INTEGER NOT NULL,
    "progress" INTEGER NOT NULL DEFAULT 0,
    "reachedAt" TIMESTAMP(3),

    CONSTRAINT "DailyGoal_pkey" PRIMARY KEY ("userId","date")
);

-- CreateTable
CREATE TABLE "Reward" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "kind" "RewardKind" NOT NULL,
    "battleId" TEXT,
    "xp" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "seenAt" TIMESTAMP(3),

    CONSTRAINT "Reward_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Title" (
    "code" TEXT NOT NULL,
    "threshold" INTEGER NOT NULL,
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Title_pkey" PRIMARY KEY ("code")
);

-- CreateTable
CREATE TABLE "UserTitle" (
    "userId" TEXT NOT NULL,
    "titleCode" TEXT NOT NULL,
    "subjectId" TEXT NOT NULL DEFAULT '',
    "awardedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "seenAt" TIMESTAMP(3),

    CONSTRAINT "UserTitle_pkey" PRIMARY KEY ("userId","titleCode","subjectId")
);

-- CreateTable
CREATE TABLE "QuestionRating" (
    "userId" TEXT NOT NULL,
    "questionId" TEXT NOT NULL,
    "usefulness" INTEGER,
    "difficulty" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "QuestionRating_pkey" PRIMARY KEY ("userId","questionId")
);

-- CreateTable
CREATE TABLE "OnboardingStep" (
    "userId" TEXT NOT NULL,
    "step" "OnboardingStepKind" NOT NULL,
    "completedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OnboardingStep_pkey" PRIMARY KEY ("userId","step")
);

-- CreateTable
CREATE TABLE "CustomBattle" (
    "id" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "subjectId" TEXT NOT NULL,
    "topicId" TEXT,
    "questionCount" INTEGER NOT NULL,
    "secondsPerQuestion" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CustomBattle_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "StreakFreeze_userId_weekStart_key" ON "StreakFreeze"("userId", "weekStart");

-- CreateIndex
CREATE INDEX "Reward_userId_seenAt_idx" ON "Reward"("userId", "seenAt");

-- CreateIndex
CREATE UNIQUE INDEX "Reward_userId_battleId_kind_key" ON "Reward"("userId", "battleId", "kind");

-- CreateIndex
CREATE INDEX "UserTitle_userId_seenAt_idx" ON "UserTitle"("userId", "seenAt");

-- CreateIndex
CREATE INDEX "QuestionRating_questionId_idx" ON "QuestionRating"("questionId");

-- CreateIndex
CREATE INDEX "CustomBattle_ownerId_updatedAt_idx" ON "CustomBattle"("ownerId", "updatedAt" DESC);

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_preferredExamId_fkey" FOREIGN KEY ("preferredExamId") REFERENCES "Exam"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Battle" ADD CONSTRAINT "Battle_customBattleId_fkey" FOREIGN KEY ("customBattleId") REFERENCES "CustomBattle"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Battle" ADD CONSTRAINT "Battle_sourceBattleId_fkey" FOREIGN KEY ("sourceBattleId") REFERENCES "Battle"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StreakFreeze" ADD CONSTRAINT "StreakFreeze_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DailyGoal" ADD CONSTRAINT "DailyGoal_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Reward" ADD CONSTRAINT "Reward_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Reward" ADD CONSTRAINT "Reward_battleId_fkey" FOREIGN KEY ("battleId") REFERENCES "Battle"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserTitle" ADD CONSTRAINT "UserTitle_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserTitle" ADD CONSTRAINT "UserTitle_titleCode_fkey" FOREIGN KEY ("titleCode") REFERENCES "Title"("code") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuestionRating" ADD CONSTRAINT "QuestionRating_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuestionRating" ADD CONSTRAINT "QuestionRating_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "Question"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OnboardingStep" ADD CONSTRAINT "OnboardingStep_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CustomBattle" ADD CONSTRAINT "CustomBattle_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CustomBattle" ADD CONSTRAINT "CustomBattle_subjectId_fkey" FOREIGN KEY ("subjectId") REFERENCES "Subject"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CustomBattle" ADD CONSTRAINT "CustomBattle_topicId_fkey" FOREIGN KEY ("topicId") REFERENCES "Topic"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- ── Data ─────────────────────────────────────────────────────────────

-- Titles (names are in the translations, profile.titles.<code>).
INSERT INTO "Title" ("code", "threshold", "order") VALUES
  ('STREAK_7', 7, 1),
  ('STREAK_30', 30, 2),
  ('STREAK_100', 100, 3),
  ('SUBJECT_WARRIOR', 100, 4),
  ('QUICK', 30, 5),
  ('NIGHT_OWL', 30, 6)
ON CONFLICT ("code") DO NOTHING;

-- New badges: the rare post-battle reward and the secret "exactly 100 correct in a week".
INSERT INTO "Badge" ("id", "code", "title", "description", "icon", "order") VALUES
  ('badge_lucky', 'LUCKY',
   '{"uz":"Omadli","ru":"Везунчик","en":"Lucky"}',
   '{"uz":"Battledan keyin kamdan-kam chiqadigan sovgʻa","ru":"Редкая награда после батла","en":"A rare reward after a battle"}',
   '', 7),
  ('badge_yuzlik', 'YUZLIK',
   '{"uz":"Yuzlik","ru":"Сотня","en":"Hundred"}',
   '{"uz":"Bir haftada roppa-rosa 100 ta toʻgʻri javob","ru":"Ровно 100 верных ответов за неделю","en":"Exactly 100 correct answers in one week"}',
   '', 8)
ON CONFLICT ("code") DO NOTHING;

-- "Profilingni tugat": steps existing users have already done.
INSERT INTO "OnboardingStep" ("userId", "step", "completedAt")
SELECT "id", 'SIGNED_IN', "createdAt" FROM "User"
ON CONFLICT DO NOTHING;

INSERT INTO "OnboardingStep" ("userId", "step", "completedAt")
SELECT "userId", 'FIRST_TEST', MIN("finishedAt") FROM "TestAttempt"
WHERE "finishedAt" IS NOT NULL GROUP BY "userId"
ON CONFLICT DO NOTHING;

INSERT INTO "OnboardingStep" ("userId", "step", "completedAt")
SELECT p."userId", 'FIRST_BATTLE', MIN(b."finishedAt") FROM "BattlePlayer" p
JOIN "Battle" b ON b."id" = p."battleId"
WHERE b."status" = 'FINISHED' AND b."finishedAt" IS NOT NULL GROUP BY p."userId"
ON CONFLICT DO NOTHING;

INSERT INTO "OnboardingStep" ("userId", "step", "completedAt")
SELECT "userId", 'FRIEND_INVITED', MIN("createdAt") FROM "Friendship" GROUP BY "userId"
ON CONFLICT DO NOTHING;
