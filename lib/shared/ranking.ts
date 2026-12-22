import type { AvatarFrame } from './constants';
import type { TitleLabel } from './titles';
import type { LocalizedText } from './localized';

export const BADGE_CODES = [
  'FIRST_TEST',
  'FIRST_WIN',
  'STREAK_7',
  'STREAK_30',
  'CORRECT_100',
  'PERFECT_TEST',
] as const;
export type BadgeCode = (typeof BADGE_CODES)[number];

/** Badges not listed as "still to earn": the rare post-battle one and the secret one. */
export const HIDDEN_BADGES = ['LUCKY', 'YUZLIK'] as const;

export const STREAK_BADGES: ReadonlyArray<{ code: BadgeCode; days: number }> = [
  { code: 'STREAK_7', days: 7 },
  { code: 'STREAK_30', days: 30 },
];

/** Streak badges a run of `streak` days has earned. */
export function streakBadgeCodes(streak: number): BadgeCode[] {
  return STREAK_BADGES.filter((badge) => streak >= badge.days).map((badge) => badge.code);
}

export interface BadgeView {
  code: string;
  title: LocalizedText;
  description: LocalizedText;
  awardedAt: string;
}

export const LEADERBOARD_PERIODS = ['week', 'all'] as const;
export type LeaderboardPeriod = (typeof LEADERBOARD_PERIODS)[number];
export const LEADERBOARD_SCOPES = ['global', 'friends'] as const;
export type LeaderboardScope = (typeof LEADERBOARD_SCOPES)[number];

export interface RankingEntry {
  rank: number;
  userId: string;
  name: string;
  photoUrl: string | null;
  level: number;
  isPro: boolean;
  /** Current streak (0 once a day was missed). */
  streak: number;
  /** Ranked XP for the period. */
  xp: number;
  /** The title the player chose to show under their name. */
  title: TitleLabel | null;
  /** The avatar frame colour the player chose. */
  frame: AvatarFrame | null;
}

export interface RankingView {
  period: LeaderboardPeriod;
  scope: LeaderboardScope;
  entries: RankingEntry[];
  /** The viewer's own row when it is not among `entries` (null when they have no XP yet). */
  me: RankingEntry | null;
  meId: string;
  /** ISO time the weekly ranking starts over. */
  weekEndsAt: string;
}

export interface FriendView {
  userId: string;
  name: string;
  photoUrl: string | null;
  level: number;
  isPro: boolean;
  streak: number;
  weeklyXp: number;
}

export interface InviteLinks {
  code: string;
  web: string;
  /** Telegram bot deep link; null until the bot username is configured. */
  bot: string | null;
}

export interface InviterView {
  userId: string;
  name: string;
  photoUrl: string | null;
  level: number;
}

export interface OpponentView {
  userId: string;
  name: string;
  photoUrl: string | null;
  isFriend: boolean;
}

/**
 * Competition ranking ("1, 2, 2, 4") for rows already sorted by score, best first.
 * Correct for a top-N slice too: every higher score is inside the slice.
 */
export function competitionRanks(scores: readonly number[], firstRank = 1): number[] {
  const ranks: number[] = [];
  scores.forEach((score, index) => {
    const previous = scores[index - 1];
    ranks.push(
      index > 0 && previous === score ? (ranks[index - 1] ?? firstRank) : firstRank + index,
    );
  });
  return ranks;
}
