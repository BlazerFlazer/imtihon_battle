import type { DailyGoalView } from './habits';
import type { Locale } from './constants';
import type { LocalizedText } from './localized';

export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD';

export interface DailyUsageInfo {
  /** Practice questions answered today (Asia/Tashkent). */
  used: number;
  /** null for PRO: unlimited. */
  limit: number | null;
  remaining: number | null;
  isPro: boolean;
  /** Next 00:00 in Asia/Tashkent, ISO string. */
  resetsAt: string;
}

/** Revealed only after the question has been answered. Indices are in display order. */
export interface AnsweredInfo {
  selectedIndex: number | null;
  correctIndex: number;
  isCorrect: boolean;
  xpAwarded: number;
  shortExplanation: LocalizedText;
  /** null when there is no full solution, or when it is locked (free plan). */
  fullSolution: LocalizedText | null;
  fullSolutionLocked: boolean;
}

export interface PracticeQuestion {
  id: string;
  text: LocalizedText;
  /** Already shuffled for this attempt. */
  options: LocalizedText[];
  imageUrl: string | null;
  difficulty: Difficulty;
  answer: AnsweredInfo | null;
}

export interface AttemptTopicInfo {
  id: string;
  slug: string;
  title: LocalizedText;
  subjectSlug: string;
  subjectTitle: LocalizedText;
  examSlug: string;
}

export type AttemptMode = 'TOPIC' | 'MISTAKES';

export interface AttemptState {
  id: string;
  mode: AttemptMode;
  /** Null for MISTAKES attempts, which mix several topics. */
  topic: AttemptTopicInfo | null;
  timerEnabled: boolean;
  secondsPerQuestion: number;
  questions: PracticeQuestion[];
  correctCount: number;
  answeredCount: number;
  xpEarned: number;
  startedAt: string;
  finishedAt: string | null;
  locale: Locale;
  usage: DailyUsageInfo;
}

export interface StartAttemptResponse {
  attemptId: string;
  resumed: boolean;
}

export interface AnswerResponse {
  questionId: string;
  answer: AnsweredInfo;
  attempt: { correctCount: number; answeredCount: number; xpEarned: number; finished: boolean };
  usage: DailyUsageInfo;
  user: {
    xp: number;
    level: number;
    leveledUp: boolean;
    /** The new streak when this answer was the first activity today, otherwise null. */
    streak: number | null;
    /** Badges this answer has just earned (shown by the badge celebration). */
    newBadges: number;
    /** Today's goal after this answer; `reachedNow` only on the answer that reached it. */
    goal: DailyGoalView & { reachedNow: boolean };
  };
}

export const REPORT_REASONS = ['WRONG_ANSWER', 'TYPO', 'UNCLEAR', 'OTHER'] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];

export interface WeakTopic {
  id: string;
  slug: string;
  title: LocalizedText;
  subjectSlug: string;
  subjectTitle: LocalizedText;
  examSlug: string;
  isPremium: boolean;
  correct: number;
  total: number;
  /** ISO time of the latest wrong answer. */
  lastWrongAt: string | null;
}
