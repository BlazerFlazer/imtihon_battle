import 'server-only';
import { db } from '@/lib/db';
import { PRACTICE_RESUME_HOURS } from '@/lib/shared/constants';
import type { LocalizedText } from '@/lib/shared/localized';
import type { AttemptMode } from '@/lib/shared/practice';

export interface ResumableAttempt {
  id: string;
  mode: AttemptMode;
  topicTitle: LocalizedText | null;
  subjectTitle: LocalizedText | null;
  answeredCount: number;
  total: number;
}

/** The most recent unfinished test that can still be resumed ("Continue where you left off"). */
export async function getResumableAttempt(userId: string): Promise<ResumableAttempt | null> {
  const attempt = await db.testAttempt.findFirst({
    where: {
      userId,
      finishedAt: null,
      startedAt: { gte: new Date(Date.now() - PRACTICE_RESUME_HOURS * 3600_000) },
    },
    orderBy: { startedAt: 'desc' },
    include: { topic: { select: { title: true, subject: { select: { title: true } } } } },
  });
  if (!attempt) return null;
  return {
    id: attempt.id,
    mode: attempt.mode,
    topicTitle: (attempt.topic?.title as LocalizedText | undefined) ?? null,
    subjectTitle: (attempt.topic?.subject.title as LocalizedText | undefined) ?? null,
    answeredCount: attempt.answeredCount,
    total: attempt.questionIds.length,
  };
}
