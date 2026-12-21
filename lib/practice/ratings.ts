import 'server-only';
import { ApiError } from '@/lib/api/errors';
import { db } from '@/lib/db';

export interface RatingInput {
  usefulness?: number;
  difficulty?: number;
}

/** Saves the user's stars for a question they have answered (in practice or a battle). */
export async function rateQuestion(userId: string, questionId: string, input: RatingInput) {
  const [practice, battle] = await Promise.all([
    db.answer.findFirst({ where: { userId, questionId }, select: { id: true } }),
    db.battleAnswer.findFirst({ where: { userId, questionId }, select: { id: true } }),
  ]);
  // Rating before answering would hint nothing, but it would also mean nothing.
  if (!practice && !battle) throw new ApiError(409, 'NOT_ANSWERED');
  const row = await db.questionRating.upsert({
    where: { userId_questionId: { userId, questionId } },
    create: { userId, questionId, ...input },
    update: input,
    select: { usefulness: true, difficulty: true },
  });
  return row;
}

export interface QuestionRatingStats {
  questionId: string;
  count: number;
  usefulness: number | null;
  difficulty: number | null;
}

/** Average stars per question for the admin panel. */
export async function ratingStats(
  questionIds: string[],
): Promise<Map<string, QuestionRatingStats>> {
  if (questionIds.length === 0) return new Map();
  const rows = await db.questionRating.groupBy({
    by: ['questionId'],
    where: { questionId: { in: questionIds } },
    _count: { _all: true },
    _avg: { usefulness: true, difficulty: true },
  });
  return new Map(
    rows.map((row) => [
      row.questionId,
      {
        questionId: row.questionId,
        count: row._count._all,
        usefulness: row._avg.usefulness,
        difficulty: row._avg.difficulty,
      },
    ]),
  );
}
