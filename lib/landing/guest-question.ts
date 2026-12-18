import 'server-only';
import { randomInt } from 'node:crypto';
import { unstable_cache } from 'next/cache';
import { ApiError } from '@/lib/api/errors';
import { db } from '@/lib/db';
import type { Locale } from '@/lib/shared/constants';
import type { GuestQuestion, GuestVerdict } from '@/lib/shared/guest-question';
import { localize, parseLocalized, questionOptionsSchema } from '@/lib/shared/localized';

/** Free questions in published topics, subjects and exams; no pictures, to keep the hero light. */
const eligible = {
  isPublished: true,
  isPremium: false,
  imageUrl: null,
  topic: {
    isPublished: true,
    isPremium: false,
    subject: { isPublished: true, exam: { isPublished: true } },
  },
} as const;

const POOL_SIZE = 300;

/** Ids to draw from, refreshed every ten minutes. */
const questionPool = unstable_cache(
  async (): Promise<string[]> => {
    const rows = await db.question.findMany({
      where: eligible,
      select: { id: true },
      orderBy: { createdAt: 'desc' },
      take: POOL_SIZE,
    });
    return rows.map((row) => row.id);
  },
  ['guest-question-pool'],
  { revalidate: 600 },
);

/** A random free question, never the one the visitor just saw. Null when the bank is empty. */
export async function pickGuestQuestion(
  locale: Locale,
  excludeId?: string,
): Promise<GuestQuestion | null> {
  const pool = await questionPool();
  const choices = pool.length > 1 ? pool.filter((id) => id !== excludeId) : pool;
  if (choices.length === 0) return null;
  const id = choices[randomInt(choices.length)]!;

  const question = await db.question.findFirst({
    where: { id, ...eligible },
    select: {
      id: true,
      text: true,
      options: true,
      topic: {
        select: { subject: { select: { title: true, exam: { select: { title: true } } } } },
      },
    },
  });
  if (!question) return null;

  return {
    id: question.id,
    subject: localize(parseLocalized(question.topic.subject.title), locale),
    exam: localize(parseLocalized(question.topic.subject.exam.title), locale),
    text: localize(parseLocalized(question.text), locale),
    options: questionOptionsSchema
      .parse(question.options)
      .map((option) => localize(option, locale)),
  };
}

/** Checks a visitor's answer. Nothing is stored and the daily limit is not touched. */
export async function checkGuestAnswer(
  questionId: string,
  answer: number | null,
  locale: Locale,
): Promise<GuestVerdict> {
  const question = await db.question.findFirst({
    where: { id: questionId, ...eligible },
    select: { correctIndex: true, shortExplanation: true },
  });
  if (!question) throw new ApiError(404, 'NOT_FOUND');
  return {
    chosenIndex: answer,
    correctIndex: question.correctIndex,
    isCorrect: answer === question.correctIndex,
    explanation: localize(parseLocalized(question.shortExplanation), locale),
  };
}
