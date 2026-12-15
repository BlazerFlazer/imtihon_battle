import 'server-only';
import { randomInt } from 'node:crypto';
import { db, type User } from '@/lib/db';
import { ApiError } from '@/lib/api/errors';
import { isProActive } from '@/lib/auth/users';
import { PRACTICE_RESUME_HOURS, TEST_QUESTION_COUNT } from '@/lib/shared/constants';
import type { LocalizedText } from '@/lib/shared/localized';
import type { StartAttemptResponse, WeakTopic } from '@/lib/shared/practice';
import { isWeakTopic, rankWeakTopics } from '@/lib/shared/weak-topics';

/** How many weak topics feed one personal test. */
const MISTAKES_TOPIC_COUNT = 5;

/**
 * Topics where the user is weak: accuracy below 70 % with at least 5 answers,
 * the most recent mistakes first.
 */
export async function getWeakTopics(userId: string, limit?: number): Promise<WeakTopic[]> {
  const stats = await db.topicStat.findMany({
    where: {
      userId,
      topic: { isPublished: true, subject: { isPublished: true, exam: { isPublished: true } } },
    },
    include: {
      topic: {
        select: {
          id: true,
          slug: true,
          title: true,
          isPremium: true,
          subject: { select: { slug: true, title: true, exam: { select: { slug: true } } } },
        },
      },
    },
  });

  const weak = rankWeakTopics(stats.filter(isWeakTopic)).map((stat) => ({
    id: stat.topic.id,
    slug: stat.topic.slug,
    title: stat.topic.title as LocalizedText,
    subjectSlug: stat.topic.subject.slug,
    subjectTitle: stat.topic.subject.title as LocalizedText,
    examSlug: stat.topic.subject.exam.slug,
    isPremium: stat.topic.isPremium,
    correct: stat.correct,
    total: stat.total,
    lastWrongAt: stat.lastWrongAt?.toISOString() ?? null,
  }));
  return limit === undefined ? weak : weak.slice(0, limit);
}

function shuffled<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = randomInt(i + 1);
    [copy[i], copy[j]] = [copy[j] as T, copy[i] as T];
  }
  return copy;
}

/**
 * Builds the personal test. Inside each weak topic: questions whose latest answer was wrong
 * (freshest first), then never-seen ones, then the rest (longest ago first). Topics take turns,
 * in weak-topic order, so every weak topic is represented.
 */
async function pickMistakeQuestions(userId: string, topicIds: string[]): Promise<string[]> {
  const questions = await db.question.findMany({
    where: { topicId: { in: topicIds }, isPublished: true },
    select: { id: true, topicId: true },
  });
  const answers = await db.answer.findMany({
    where: { userId, questionId: { in: questions.map((question) => question.id) } },
    orderBy: { createdAt: 'desc' },
    select: { questionId: true, isCorrect: true, createdAt: true },
  });
  const latest = new Map<string, { isCorrect: boolean; at: number }>();
  for (const answer of answers) {
    if (!latest.has(answer.questionId)) {
      latest.set(answer.questionId, {
        isCorrect: answer.isCorrect,
        at: answer.createdAt.getTime(),
      });
    }
  }

  const queues = topicIds.map((topicId) => {
    const own = questions.filter((question) => question.topicId === topicId).map((q) => q.id);
    const wrong = own
      .filter((id) => latest.get(id)?.isCorrect === false)
      .sort((a, b) => (latest.get(b)?.at ?? 0) - (latest.get(a)?.at ?? 0));
    const unseen = shuffled(own.filter((id) => !latest.has(id)));
    const rest = own
      .filter((id) => latest.get(id)?.isCorrect === true)
      .sort((a, b) => (latest.get(a)?.at ?? 0) - (latest.get(b)?.at ?? 0));
    return [...wrong, ...unseen, ...rest];
  });

  const picked: string[] = [];
  for (let round = 0; picked.length < TEST_QUESTION_COUNT; round += 1) {
    let added = false;
    for (const queue of queues) {
      const next = queue[round];
      if (next !== undefined && picked.length < TEST_QUESTION_COUNT) {
        picked.push(next);
        added = true;
      }
    }
    if (!added) break;
  }
  return picked;
}

/** «Xatolar ustida ishlash»: a PRO-only test built from the user's weak topics. */
export async function startMistakesAttempt(
  user: User,
  options: { restart: boolean },
): Promise<StartAttemptResponse> {
  if (!isProActive(user)) throw new ApiError(403, 'PRO_REQUIRED');

  if (!options.restart) {
    const unfinished = await db.testAttempt.findFirst({
      where: {
        userId: user.id,
        mode: 'MISTAKES',
        finishedAt: null,
        startedAt: { gte: new Date(Date.now() - PRACTICE_RESUME_HOURS * 3600_000) },
      },
      orderBy: { startedAt: 'desc' },
      select: { id: true },
    });
    if (unfinished) return { attemptId: unfinished.id, resumed: true };
  }

  const weak = await getWeakTopics(user.id, MISTAKES_TOPIC_COUNT);
  if (weak.length === 0) throw new ApiError(409, 'NO_WEAK_TOPICS');

  const questionIds = await pickMistakeQuestions(
    user.id,
    weak.map((topic) => topic.id),
  );
  if (questionIds.length === 0) throw new ApiError(409, 'NO_WEAK_TOPICS');

  const attempt = await db.testAttempt.create({
    data: { userId: user.id, topicId: null, mode: 'MISTAKES', questionIds },
    select: { id: true },
  });
  return { attemptId: attempt.id, resumed: false };
}
