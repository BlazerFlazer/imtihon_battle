-- AlterTable
ALTER TABLE "User" ADD COLUMN     "lastFreezeWeek" DATE;

-- CreateIndex
CREATE INDEX "BattleAnswer_userId_createdAt_idx" ON "BattleAnswer"("userId", "createdAt");
