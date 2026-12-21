import 'server-only';
import { unstable_cache } from 'next/cache';
import { db } from '@/lib/db';
import { QUESTION_STATS_MIN_ANSWERS } from '@/lib/shared/constants';

export interface QuestionStats {
  /** Share of all answers (tests and battles) that were correct, 0–100. */
  percent: number;
  total: number;
}

async function readStats(questionId: string): Promise<QuestionStats | null> {
  const [practice, battle] = await Promise.all([
    db.answer.groupBy({ by: ['isCorrect'], where: { questionId }, _count: { _all: true } }),
    db.battleAnswer.groupBy({ by: ['isCorrect'], where: { questionId }, _count: { _all: true } }),
  ]);
  let total = 0;
  let correct = 0;
  for (const row of [...practice, ...battle]) {
    total += row._count._all;
    if (row.isCorrect) correct += row._count._all;
  }
  // Too few answers say nothing yet; the line is hidden rather than showing a noisy number.
  if (total < QUESTION_STATS_MIN_ANSWERS) return null;
  return { percent: Math.round((correct / total) * 100), total };
}

/** "62% toʻgʻri javob berdi": cached for a minute per question. */
export function questionStats(questionId: string): Promise<QuestionStats | null> {
  return unstable_cache(() => readStats(questionId), ['question-stats', questionId], {
    revalidate: 60,
  })();
}
