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
