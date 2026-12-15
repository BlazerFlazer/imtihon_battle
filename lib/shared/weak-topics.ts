import { WEAK_TOPIC_ACCURACY_THRESHOLD, WEAK_TOPIC_MIN_ANSWERS } from './constants';

interface TopicTally {
  correct: number;
  total: number;
  lastWrongAt: Date | null;
}

/** Weak = accuracy below 70 % with at least 5 answers (both in constants). */
export function isWeakTopic(stat: Pick<TopicTally, 'correct' | 'total'>): boolean {
  return (
    stat.total >= WEAK_TOPIC_MIN_ANSWERS &&
    stat.correct / stat.total < WEAK_TOPIC_ACCURACY_THRESHOLD
  );
}

/** Strong = enough answers and at or above the threshold. */
export function isStrongTopic(stat: Pick<TopicTally, 'correct' | 'total'>): boolean {
  return (
    stat.total >= WEAK_TOPIC_MIN_ANSWERS &&
    stat.correct / stat.total >= WEAK_TOPIC_ACCURACY_THRESHOLD
  );
}

/** Freshest mistakes first; ties (or no mistake date) go to the lower accuracy. */
export function rankWeakTopics<T extends TopicTally>(stats: readonly T[]): T[] {
  return [...stats].sort((a, b) => {
    const byRecency = (b.lastWrongAt?.getTime() ?? 0) - (a.lastWrongAt?.getTime() ?? 0);
    if (byRecency !== 0) return byRecency;
    return a.correct / a.total - b.correct / b.total;
  });
}
