import type { LocalizedText } from './localized';

/** "Profilingni tugat", in order. Names: messages dashboard.onboarding.steps.<step>. */
export const ONBOARDING_STEPS = [
  'SIGNED_IN',
  'EXAM_CHOSEN',
  'FIRST_TEST',
  'FIRST_BATTLE',
  'FRIEND_INVITED',
] as const;
export type OnboardingStepCode = (typeof ONBOARDING_STEPS)[number];

export interface OnboardingView {
  steps: { step: OnboardingStepCode; done: boolean }[];
  doneCount: number;
  total: number;
}

export interface DailyGoalView {
  target: number;
  progress: number;
  reached: boolean;
}

export type RewardKindCode = 'BONUS_XP' | 'LUCKY_BADGE';

export interface RewardView {
  id: string;
  kind: RewardKindCode;
  xp: number;
  battleId: string | null;
  createdAt: string;
}

/** One square of the week strip under the streak, Monday first. */
export type WeekDayState = 'done' | 'frozen' | 'today' | 'missed' | 'future';

export interface WeekDay {
  /** YYYY-MM-DD in Tashkent. */
  date: string;
  state: WeekDayState;
}

/** Live numbers on the dashboard; each is real and hidden while it is too small to mean much. */
export interface LiveNumbers {
  /** Signed-in people seen in the last few minutes, you included. */
  online: number;
  /** People who answered at least one battle question today (Tashkent). */
  battlePlayersToday: number;
}

/** "Haftaning eng qiyin savoli": the text only, never the options or the answer. */
export interface WeeklyQuestionView {
  questionId: string;
  text: LocalizedText;
  topicTitle: LocalizedText;
  subjectTitle: LocalizedText;
  /** Share answered right over the last 7 days, rounded to the nearest whole percent. */
  percent: number;
  total: number;
}
