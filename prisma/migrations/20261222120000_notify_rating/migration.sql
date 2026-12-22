-- Rating, fresh-start and battle-result messages in the bot (on by default, one switch).
ALTER TABLE "User" ADD COLUMN "notifyRating" BOOLEAN NOT NULL DEFAULT true;
