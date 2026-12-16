-- AlterTable
ALTER TABLE "UserBadge" ADD COLUMN     "seenAt" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "UserBadge_userId_seenAt_idx" ON "UserBadge"("userId", "seenAt");

