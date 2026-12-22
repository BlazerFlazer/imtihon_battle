import 'server-only';
import { unstable_cache } from 'next/cache';
import { db, type User } from '@/lib/db';
import { ApiError } from '@/lib/api/errors';
import {
  PRACTICE_RESUME_HOURS,
  WEEKLY_QUESTION_DAYS,
  WEEKLY_QUESTION_MIN_ANSWERS,
} from '@/lib/shared/constants';
import type { WeeklyQuestionView } from '@/lib/shared/habits';
import type { LocalizedText } from '@/lib/shared/localized';
import type { StartAttemptResponse } from '@/lib/shared/practice';
import { getDailyUsage } from './usage';

/**
 * The free, published question people got right least often over the last 7 days (tests and
 * battles together), among those answered at least 5 times. Null when nothing qualifies.
 */
async function findWeeklyQuestion(): Promise<WeeklyQuestionView | null> {
  const since = new Date(Date.now() - WEEKLY_QUESTION_DAYS * 24 * 3600_000).toISOString();
  const rows = await db.$queryRaw<{ questionId: string; total: number; correct: number }[]>`
    SELECT t."questionId", count(*)::int AS total,
           (count(*) FILTER (WHERE t."isCorrect"))::int AS correct
    FROM (
      SELECT "questionId", "isCorrect", "createdAt" FROM "Answer"
      UNION ALL
      SELECT "questionId", "isCorrect", "createdAt" FROM "BattleAnswer"
    ) AS t
    JOIN "Question" q ON q."id" = t."questionId"
    JOIN "Topic" tp ON tp."id" = q."topicId"
    JOIN "Subject" s ON s."id" = tp."subjectId"
    JOIN "Exam" e ON e."id" = s."examId"
    WHERE t."createdAt" >= (${since}::timestamptz AT TIME ZONE 'UTC')
      AND q."isPublished" AND NOT q."isPremium"
      AND tp."isPublished" AND NOT tp."isPremium"
      AND s."isPublished" AND e."isPublished"
    GROUP BY t."questionId"
    HAVING count(*) >= ${WEEKLY_QUESTION_MIN_ANSWERS}
    ORDER BY (count(*) FILTER (WHERE t."isCorrect"))::float / count(*) ASC, count(*) DESC,
             t."questionId"
    LIMIT 1`;
  const row = rows[0];
  if (!row) return null;
  const question = await db.question.findUnique({
    where: { id: row.questionId },
    select: {
      text: true,
      topic: { select: { title: true, subject: { select: { title: true } } } },
    },
  });
  if (!question) return null;
  return {
    questionId: row.questionId,
    text: question.text as LocalizedText,
    topicTitle: question.topic.title as LocalizedText,
    subjectTitle: question.topic.subject.title as LocalizedText,
    percent: Math.round((row.correct / row.total) * 100),
    total: row.total,
  };
}

/** Recomputed at most every 15 minutes for everyone. */
export const weeklyQuestion = unstable_cache(findWeeklyQuestion, ['weekly-question'], {
  revalidate: 900,
});

/**
 * "Sinab koʻring": a one-question test of this week's question, through the usual test screen.
 * The server picks the question, so a client cannot open any question it likes this way.
 */
export async function startWeeklyAttempt(user: User): Promise<StartAttemptResponse> {
  const weekly = await weeklyQuestion();
  if (!weekly) throw new ApiError(404, 'NOT_FOUND');
  // Opened before and left unanswered: go back to it instead of piling up empty attempts.
  const unfinished = await db.testAttempt.findFirst({
    where: {
      userId: user.id,
      mode: 'TOPIC',
      finishedAt: null,
      questionIds: { equals: [weekly.questionId] },
      startedAt: { gte: new Date(Date.now() - PRACTICE_RESUME_HOURS * 3600_000) },
    },
    orderBy: { startedAt: 'desc' },
    select: { id: true },
  });
  if (unfinished) return { attemptId: unfinished.id, resumed: true };
  const usage = await getDailyUsage(user);
  if (usage.remaining === 0) throw new ApiError(403, 'DAILY_LIMIT');
  const question = await db.question.findUnique({
    where: { id: weekly.questionId },
    select: { topicId: true },
  });
  if (!question) throw new ApiError(404, 'NOT_FOUND');
  const attempt = await db.testAttempt.create({
    data: {
      userId: user.id,
      topicId: question.topicId,
      mode: 'TOPIC',
      questionIds: [weekly.questionId],
    },
    select: { id: true },
  });
  return { attemptId: attempt.id, resumed: false };
}
