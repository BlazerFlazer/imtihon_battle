import 'server-only';
import { randomInt } from 'node:crypto';
import { db, Prisma, type Question, type User } from '@/lib/db';
import { ApiError } from '@/lib/api/errors';
import { isProActive } from '@/lib/auth/users';
import {
  FREE_DAILY_QUESTION_LIMIT,
  PRACTICE_RESUME_HOURS,
  PRACTICE_SECONDS_PER_QUESTION,
  TEST_QUESTION_COUNT,
} from '@/lib/shared/constants';
import { tashkentDateKey } from '@/lib/shared/format';
import type { LocalizedText } from '@/lib/shared/localized';
import type {
  AnsweredInfo,
  AnswerResponse,
  AttemptState,
  PracticeQuestion,
  StartAttemptResponse,
} from '@/lib/shared/practice';
import { activeToday, grantBadges, touchStreak } from '@/lib/progress/achievements';
import { bumpDailyGoal, completeOnboardingStep, getDailyGoal } from '@/lib/progress/habits';
import { isNightInTashkent } from '@/lib/progress/titles';
import { levelForXp, practiceAnswerXp, tashkentWeekStartKey } from '@/lib/shared/progression';
import { optionOrder, toDisplayIndex, toOriginalIndex } from './shuffle';
import { getDailyUsage, usageInfo } from './usage';

function shuffled<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = randomInt(i + 1);
    [copy[i], copy[j]] = [copy[j] as T, copy[i] as T];
  }
  return copy;
}

// ── Start ──────────────────────────────────────────────────────────

/**
 * Picks the questions for a new topic test: never-seen first, then ones the user got wrong,
 * then the rest, random inside each group.
 */
async function pickQuestions(
  userId: string,
  topicId: string,
  includePremium: boolean,
): Promise<string[]> {
  const pool = await db.question.findMany({
    where: { topicId, isPublished: true, ...(includePremium ? {} : { isPremium: false }) },
    select: { id: true },
  });
  const ids = pool.map((question) => question.id);
  const history = await db.answer.findMany({
    where: { userId, questionId: { in: ids } },
    select: { questionId: true, isCorrect: true },
  });
  const seen = new Set(history.map((answer) => answer.questionId));
  const missed = new Set(
    history.filter((answer) => !answer.isCorrect).map((answer) => answer.questionId),
  );

  const unseen = shuffled(ids.filter((id) => !seen.has(id)));
  const wrong = shuffled(ids.filter((id) => seen.has(id) && missed.has(id)));
  const rest = shuffled(ids.filter((id) => seen.has(id) && !missed.has(id)));
  return [...unseen, ...wrong, ...rest].slice(0, TEST_QUESTION_COUNT);
}

export async function startTopicAttempt(
  user: User,
  topicId: string,
  options: { timerEnabled: boolean; restart: boolean },
): Promise<StartAttemptResponse> {
  const topic = await db.topic.findFirst({
    where: {
      id: topicId,
      isPublished: true,
      subject: { isPublished: true, exam: { isPublished: true } },
    },
    select: { id: true, isPremium: true },
  });
  if (!topic) throw new ApiError(404, 'NOT_FOUND');

  const isPro = isProActive(user);
  if (topic.isPremium && !isPro) throw new ApiError(403, 'PRO_REQUIRED');

  if (!options.restart) {
    const recent = await db.testAttempt.findMany({
      where: {
        userId: user.id,
        topicId,
        mode: 'TOPIC',
        finishedAt: null,
        startedAt: { gte: new Date(Date.now() - PRACTICE_RESUME_HOURS * 3600_000) },
      },
      orderBy: { startedAt: 'desc' },
      take: 10,
      select: { id: true, questionIds: true },
    });
    // The question of the week is a one-question attempt of the same topic: not this test.
    const unfinished = recent.find((attempt) => attempt.questionIds.length > 1);
    if (unfinished) return { attemptId: unfinished.id, resumed: true };
  }

  const usage = await getDailyUsage(user);
  if (usage.remaining === 0) throw new ApiError(403, 'DAILY_LIMIT');

  const questionIds = await pickQuestions(user.id, topicId, isPro);
  if (questionIds.length === 0) throw new ApiError(404, 'NOT_FOUND');

  const attempt = await db.testAttempt.create({
    data: {
      userId: user.id,
      topicId,
      mode: 'TOPIC',
      questionIds,
      timerEnabled: options.timerEnabled,
    },
    select: { id: true },
  });
  return { attemptId: attempt.id, resumed: false };
}

// ── State ──────────────────────────────────────────────────────────

type QuestionRow = Pick<
  Question,
  | 'id'
  | 'text'
  | 'options'
  | 'imageUrl'
  | 'difficulty'
  | 'correctIndex'
  | 'shortExplanation'
  | 'fullSolution'
  | 'topicId'
>;

const questionSelect = {
  id: true,
  text: true,
  options: true,
  imageUrl: true,
  difficulty: true,
  correctIndex: true,
  shortExplanation: true,
  fullSolution: true,
  topicId: true,
} as const;

function revealAnswer(
  question: QuestionRow,
  order: number[],
  answer: { selectedIndex: number | null; isCorrect: boolean; xpAwarded: number },
  isPro: boolean,
): AnsweredInfo {
  const hasSolution = question.fullSolution !== null;
  return {
    selectedIndex:
      answer.selectedIndex === null ? null : toDisplayIndex(order, answer.selectedIndex),
    correctIndex: toDisplayIndex(order, question.correctIndex),
    isCorrect: answer.isCorrect,
    xpAwarded: answer.xpAwarded,
    shortExplanation: question.shortExplanation as LocalizedText,
    // The full solution never leaves the server for free users, not even blurred.
    fullSolution: hasSolution && isPro ? (question.fullSolution as LocalizedText) : null,
    fullSolutionLocked: hasSolution && !isPro,
  };
}

function toPracticeQuestion(
  attemptId: string,
  question: QuestionRow,
  answered: AnsweredInfo | null,
): PracticeQuestion {
  const order = optionOrder(attemptId, question.id);
  const original = question.options as LocalizedText[];
  return {
    id: question.id,
    text: question.text as LocalizedText,
    options: order.map((index) => original[index] as LocalizedText),
    imageUrl: question.imageUrl,
    difficulty: question.difficulty,
    // correctIndex is only included through `answered`, i.e. after the user has answered.
    answer: answered,
  };
}

async function loadOwnAttempt(user: User, attemptId: string) {
  const attempt = await db.testAttempt.findUnique({
    where: { id: attemptId },
    include: {
      topic: { include: { subject: { include: { exam: { select: { slug: true } } } } } },
      answers: {
        select: { questionId: true, selectedIndex: true, isCorrect: true, xpAwarded: true },
      },
    },
  });
  // Someone else's attempt looks exactly like a missing one.
  if (!attempt || attempt.userId !== user.id) throw new ApiError(404, 'NOT_FOUND');
  return attempt;
}

export async function getAttemptState(user: User, attemptId: string): Promise<AttemptState> {
  const attempt = await loadOwnAttempt(user, attemptId);
  const isPro = isProActive(user);
  const rows = await db.question.findMany({
    where: { id: { in: attempt.questionIds } },
    select: questionSelect,
  });
  const byId = new Map(rows.map((row) => [row.id, row]));
  const answers = new Map(attempt.answers.map((answer) => [answer.questionId, answer]));

  const questions = attempt.questionIds.flatMap((id) => {
    const row = byId.get(id);
    if (!row) return []; // deleted since the attempt started
    const answer = answers.get(id);
    const revealed = answer ? revealAnswer(row, optionOrder(attempt.id, id), answer, isPro) : null;
    return [toPracticeQuestion(attempt.id, row, revealed)];
  });

  const topic = attempt.topic;
  return {
    id: attempt.id,
    topic: topic
      ? {
          id: topic.id,
          slug: topic.slug,
          title: topic.title as LocalizedText,
          subjectSlug: topic.subject.slug,
          subjectTitle: topic.subject.title as LocalizedText,
          examSlug: topic.subject.exam.slug,
        }
      : null,
    mode: attempt.mode,
    timerEnabled: attempt.timerEnabled,
    secondsPerQuestion: PRACTICE_SECONDS_PER_QUESTION,
    questions,
    correctCount: attempt.correctCount,
    answeredCount: attempt.answeredCount,
    xpEarned: attempt.xpEarned,
    startedAt: attempt.startedAt.toISOString(),
    finishedAt: attempt.finishedAt?.toISOString() ?? null,
    locale: user.language,
    usage: await getDailyUsage(user),
  };
}

// ── Answer ─────────────────────────────────────────────────────────

export interface SubmitAnswerInput {
  questionId: string;
  /** Display index (after shuffling), or null when the timer ran out. */
  selectedIndex: number | null;
  timeMs: number | null;
}

export async function submitAnswer(
  user: User,
  attemptId: string,
  input: SubmitAnswerInput,
): Promise<AnswerResponse> {
  const attempt = await loadOwnAttempt(user, attemptId);
  if (!attempt.questionIds.includes(input.questionId)) throw new ApiError(404, 'NOT_FOUND');

  const question = await db.question.findUnique({
    where: { id: input.questionId },
    select: questionSelect,
  });
  if (!question) throw new ApiError(404, 'NOT_FOUND');

  const isPro = isProActive(user);
  const order = optionOrder(attempt.id, question.id);
  const existing = attempt.answers.find((answer) => answer.questionId === question.id);
  if (existing) return idempotentReplay(user, attempt.id, question, order, existing, isPro);
  if (attempt.finishedAt) throw new ApiError(409, 'ATTEMPT_FINISHED');

  const selectedOriginal =
    input.selectedIndex === null ? null : toOriginalIndex(order, input.selectedIndex);
  const isCorrect = selectedOriginal === question.correctIndex;
  const now = new Date();
  const dayKey = tashkentDateKey(now);
  const weekKey = tashkentWeekStartKey(now);
  // The question's own topic: MISTAKES attempts span several topics.
  const topicId = question.topicId;
  const totalQuestions = attempt.questionIds.length;
  const answeredIds = new Set(attempt.answers.map((answer) => answer.questionId));
  const otherIds = attempt.questionIds.filter((id) => id !== question.id && !answeredIds.has(id));

  try {
    return await db.$transaction(async (tx) => {
      // Atomic daily counter. For free users the conditional update refuses the 16th question,
      // even when several requests race.
      const usageRows = await tx.$queryRaw<{ count: number }[]>`
        INSERT INTO "DailyUsage" ("userId", "date", "count")
        VALUES (${user.id}, ${dayKey}::date, 1)
        ON CONFLICT ("userId", "date") DO UPDATE SET "count" = "DailyUsage"."count" + 1
        WHERE ${isPro} OR "DailyUsage"."count" < ${FREE_DAILY_QUESTION_LIMIT}
        RETURNING "count"`;
      const usedToday = usageRows[0]?.count;
      if (usedToday === undefined) throw new ApiError(403, 'DAILY_LIMIT');

      const { xp, rankedXp } = practiceAnswerXp(isCorrect, usedToday - 1);

      // The unique (attemptId, questionId) index makes a double submit fail here.
      await tx.answer.create({
        data: {
          userId: user.id,
          questionId: question.id,
          attemptId: attempt.id,
          selectedIndex: selectedOriginal,
          isCorrect,
          timeMs: input.timeMs,
          xpAwarded: xp,
          createdAt: now,
        },
      });

      const updatedAttempt = await tx.testAttempt.update({
        where: { id: attempt.id },
        data: {
          answeredCount: { increment: 1 },
          correctCount: { increment: isCorrect ? 1 : 0 },
          xpEarned: { increment: xp },
        },
        select: { answeredCount: true, correctCount: true, xpEarned: true },
      });
      // Questions an admin deleted since the start can never be answered: do not wait for them.
      const finished =
        updatedAttempt.answeredCount >= totalQuestions ||
        (await tx.question.count({ where: { id: { in: otherIds } } })) === 0;
      if (finished)
        await tx.testAttempt.update({ where: { id: attempt.id }, data: { finishedAt: now } });

      await tx.$executeRaw`
        INSERT INTO "TopicStat" ("userId", "topicId", "correct", "total", "lastWrongAt", "lastAnsweredAt")
        VALUES (${user.id}, ${topicId}, ${isCorrect ? 1 : 0}, 1, ${isCorrect ? null : now}, ${now})
        ON CONFLICT ("userId", "topicId") DO UPDATE SET
          "correct" = "TopicStat"."correct" + EXCLUDED."correct",
          "total" = "TopicStat"."total" + 1,
          "lastWrongAt" = COALESCE(EXCLUDED."lastWrongAt", "TopicStat"."lastWrongAt"),
          "lastAnsweredAt" = EXCLUDED."lastAnsweredAt"`;

      if (rankedXp > 0) {
        await tx.$executeRaw`
          INSERT INTO "WeeklyXp" ("userId", "weekStart", "xp")
          VALUES (${user.id}, ${weekKey}::date, ${rankedXp})
          ON CONFLICT ("userId", "weekStart") DO UPDATE SET "xp" = "WeeklyXp"."xp" + EXCLUDED."xp"`;
      }

      const updatedUser = await tx.user.update({
        where: { id: user.id },
        data: { xp: { increment: xp }, rankedXp: { increment: rankedXp } },
        select: { xp: true, level: true },
      });
      const level = levelForXp(updatedUser.xp);
      if (level !== updatedUser.level)
        await tx.user.update({ where: { id: user.id }, data: { level } });

      const streak = activeToday(user.lastActiveDate, now)
        ? null
        : await touchStreak(tx, user.id, now);
      const goal = await bumpDailyGoal(tx, user.id, now, user.dailyGoal);
      if (finished) await completeOnboardingStep(tx, user.id, 'FIRST_TEST');
      const newBadges = await grantBadges(tx, user.id, now, {
        streak,
        answeredCorrectly: isCorrect,
        ...(isCorrect ? { correctInTopicId: topicId } : {}),
        nightAnswer: isNightInTashkent(now),
        ...(finished
          ? { finishedTest: { correct: updatedAttempt.correctCount, total: totalQuestions } }
          : {}),
      });

      return {
        questionId: question.id,
        answer: revealAnswer(
          question,
          order,
          { selectedIndex: selectedOriginal, isCorrect, xpAwarded: xp },
          isPro,
        ),
        attempt: { ...updatedAttempt, finished },
        usage: usageInfo(usedToday, isPro, now),
        user: {
          xp: updatedUser.xp,
          level,
          leveledUp: level > updatedUser.level,
          streak: streak ?? null,
          newBadges,
          goal,
        },
      };
    });
  } catch (error) {
    // Lost a race with a parallel submit of the same question: answer like the winner did.
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      const winner = await db.answer.findUnique({
        where: { attemptId_questionId: { attemptId: attempt.id, questionId: question.id } },
        select: { selectedIndex: true, isCorrect: true, xpAwarded: true },
      });
      if (winner) return idempotentReplay(user, attempt.id, question, order, winner, isPro);
    }
    throw error;
  }
}

/** A repeated submit changes nothing and returns the original verdict. */
async function idempotentReplay(
  user: User,
  attemptId: string,
  question: QuestionRow,
  order: number[],
  answer: { selectedIndex: number | null; isCorrect: boolean; xpAwarded: number },
  isPro: boolean,
): Promise<AnswerResponse> {
  const [attempt, freshUser, usage] = await Promise.all([
    db.testAttempt.findUniqueOrThrow({
      where: { id: attemptId },
      select: {
        answeredCount: true,
        correctCount: true,
        xpEarned: true,
        finishedAt: true,
        questionIds: true,
      },
    }),
    db.user.findUniqueOrThrow({ where: { id: user.id }, select: { xp: true, level: true } }),
    getDailyUsage(user),
  ]);
  return {
    questionId: question.id,
    answer: revealAnswer(question, order, answer, isPro),
    attempt: {
      answeredCount: attempt.answeredCount,
      correctCount: attempt.correctCount,
      xpEarned: attempt.xpEarned,
      finished: attempt.finishedAt !== null,
    },
    usage,
    user: {
      xp: freshUser.xp,
      level: freshUser.level,
      leveledUp: false,
      streak: null,
      newBadges: 0,
      goal: { ...(await getDailyGoal(user)), reachedNow: false },
    },
  };
}
