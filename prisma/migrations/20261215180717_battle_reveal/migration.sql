-- AlterTable
ALTER TABLE "Battle" ADD COLUMN     "revealedAt" TIMESTAMP(3),
ADD COLUMN     "revealedIndex" INTEGER NOT NULL DEFAULT -1;
