-- The newcomer gift is for new players only: whoever finished a test before it existed is
-- marked as done (no PRO is given), so the gift does not appear for them.
UPDATE "User" u
SET "giftClaimedAt" = NOW()
WHERE u."giftClaimedAt" IS NULL
  AND EXISTS (
    SELECT 1 FROM "TestAttempt" a WHERE a."userId" = u."id" AND a."finishedAt" IS NOT NULL
  );
