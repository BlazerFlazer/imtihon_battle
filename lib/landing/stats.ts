import 'server-only';
import { unstable_cache } from 'next/cache';
import { db } from '@/lib/db';
import { tashkentDateKey } from '@/lib/shared/format';

export interface LandingStats {
  students: number;
  answers: number;
  /** Published questions in the bank, free and PRO. */
  questions: number;
  /** Battles started today, Tashkent time. */
  battlesToday: number;
}

/** Counts straight from the database, cached for five minutes. */
export const getLandingStats = unstable_cache(
  async (): Promise<LandingStats> => {
    // Tashkent is UTC+5 all year, so local midnight is a fixed offset.
    const todayStart = new Date(`${tashkentDateKey()}T00:00:00+05:00`);
    const [students, practice, battle, questions, battlesToday] = await Promise.all([
      db.user.count({ where: { isBanned: false } }),
      db.answer.count(),
      db.battleAnswer.count(),
      db.question.count({ where: { isPublished: true } }),
      db.battle.count({ where: { startedAt: { gte: todayStart } } }),
    ]);
    return { students, answers: practice + battle, questions, battlesToday };
  },
  ['landing-stats-v2'],
  { revalidate: 300 },
);
