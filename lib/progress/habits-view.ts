import 'server-only';
import type { User } from '@/lib/db';
import { currentStreak, freezeAvailable, streakAtRisk } from '@/lib/shared/progression';
import type { DailyGoalView, OnboardingView, RewardView } from '@/lib/shared/habits';
import type { TitleView } from '@/lib/shared/titles';
import { getDailyGoal, getOnboarding } from './habits';
import { unseenRewards } from './rewards';
import { listTitles } from './titles';

export interface HabitsView {
  streak: number;
  longestStreak: number;
  streakAtRisk: boolean;
  /** This week's freeze is unused: one missed day would not end the streak. */
  freezeAvailable: boolean;
  goal: DailyGoalView;
  onboarding: OnboardingView;
  rewards: RewardView[];
  titles: TitleView[];
}

export async function getHabits(user: User, now = new Date()): Promise<HabitsView> {
  const [goal, onboarding, rewards, titles] = await Promise.all([
    getDailyGoal(user, now),
    getOnboarding(user.id),
    unseenRewards(user.id),
    listTitles(user.id),
  ]);
  return {
    streak: currentStreak(user.streak, user.lastActiveDate, now, user.lastFreezeWeek),
    longestStreak: user.longestStreak,
    streakAtRisk: streakAtRisk(user.streak, user.lastActiveDate, now, user.lastFreezeWeek),
    freezeAvailable: freezeAvailable(user.lastFreezeWeek, now),
    goal,
    onboarding,
    rewards,
    titles,
  };
}
