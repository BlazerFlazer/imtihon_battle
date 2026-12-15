import type { LocalizedText } from './localized';
import type { AttemptMode, WeakTopic } from './practice';

export interface ProfileUser {
  id: string;
  firstName: string;
  lastName: string | null;
  username: string | null;
  photoUrl: string | null;
  level: number;
  xp: number;
  /** XP inside the current level and XP the level spans. */
  levelCurrent: number;
  levelNeeded: number;
  streak: number;
  longestStreak: number;
  isPro: boolean;
  proUntil: string | null;
  memberSince: string;
}

export interface ProfileTotals {
  /** Practice and battle answers together. */
  answered: number;
  correct: number;
  testsFinished: number;
  battlesPlayed: number;
  battleWins: number;
}

export interface SubjectAccuracy {
  id: string;
  title: LocalizedText;
  correct: number;
  total: number;
}

export interface TopicAccuracy {
  id: string;
  title: LocalizedText;
  subjectTitle: LocalizedText;
  examSlug: string;
  subjectSlug: string;
  correct: number;
  total: number;
}

export interface ActivityDay {
  /** YYYY-MM-DD in Asia/Tashkent. */
  date: string;
  count: number;
}

export interface ProfileBadge {
  code: string;
  title: LocalizedText;
  description: LocalizedText;
  icon: string;
  awardedAt: string | null;
}

export interface ProfileOverview {
  user: ProfileUser;
  totals: ProfileTotals;
  subjects: SubjectAccuracy[];
  strongTopics: TopicAccuracy[];
  weakTopics: WeakTopic[];
  /** Whole weeks, Monday first, ending with the current week. */
  activity: ActivityDay[];
  badges: ProfileBadge[];
}

export interface TestHistoryItem {
  id: string;
  mode: AttemptMode;
  topicTitle: LocalizedText | null;
  subjectTitle: LocalizedText | null;
  correctCount: number;
  total: number;
  xpEarned: number;
  finishedAt: string;
}

export interface BattleHistoryItem {
  id: string;
  code: string;
  subjectTitle: LocalizedText;
  topicTitle: LocalizedText | null;
  rank: number | null;
  players: number;
  score: number;
  correctCount: number;
  questionCount: number;
  finishedAt: string;
}

export interface HistoryPage<T> {
  items: T[];
  nextCursor: string | null;
}

export const HISTORY_TYPES = ['tests', 'battles'] as const;
export type HistoryType = (typeof HISTORY_TYPES)[number];
export const HISTORY_PAGE_SIZE = 10;
/** The activity heatmap covers this many weeks. */
export const ACTIVITY_WEEKS = 26;
