import {
  BATTLE_BASE_POINTS,
  BATTLE_COMBO_X2_AT,
  BATTLE_COMBO_X3_AT,
  BATTLE_CODE_LENGTH,
  BATTLE_MAX_SPEED_BONUS,
  BATTLE_QUESTION_TIME_MS,
} from './constants';
import type { LocalizedText } from './localized';

export type BattleStatus = 'LOBBY' | 'IN_PROGRESS' | 'FINISHED' | 'CANCELLED';
/** countdown: the question is announced but the timer has not started yet. */
export type BattlePhase = 'lobby' | 'countdown' | 'question' | 'reveal' | 'finished' | 'cancelled';

export interface BattlePlayerView {
  userId: string;
  name: string;
  photoUrl: string | null;
  isPro: boolean;
  isHost: boolean;
}

export interface BattleQuestionView {
  index: number;
  total: number;
  text: LocalizedText;
  imageUrl: string | null;
  /** In the battle's own order, the same for everyone. */
  options: LocalizedText[];
  /** ISO server times: the timer runs from startsAt to deadline. */
  startsAt: string;
  deadline: string;
}

export interface BattleReveal {
  index: number;
  correctIndex: number;
  /** How many players picked each option (display order). */
  counts: number[];
  explanation: LocalizedText | null;
}

export interface LeaderboardEntry {
  userId: string;
  name: string;
  photoUrl: string | null;
  score: number;
  correctCount: number;
  rank: number;
  /** Points from the last revealed question; null if the player did not answer it. */
  lastPoints: number | null;
  lastCorrect: boolean | null;
  /** Correct answers in a row up to the last revealed question (the combo). */
  combo: number;
}

export interface MyBattleAnswer {
  index: number;
  selectedIndex: number;
}

/** Everything a client needs to (re)draw a battle; fetched on open and on every reconnect. */
export interface BattleSnapshot {
  code: string;
  status: BattleStatus;
  phase: BattlePhase;
  hostName: string;
  isHost: boolean;
  isPlayer: boolean;
  /** Joining is possible (lobby or running, not full, not finished). */
  joinable: boolean;
  /** The room's own name, if the host gave it one. */
  title: string | null;
  subjectTitle: LocalizedText;
  topicTitle: LocalizedText | null;
  questionCount: number;
  /** Time per question in this room. */
  questionTimeMs: number;
  currentIndex: number;
  players: BattlePlayerView[];
  question: BattleQuestionView | null;
  answerCount: number;
  /** Players who have answered the open question. */
  answeredIds: string[];
  myAnswer: MyBattleAnswer | null;
  reveal: BattleReveal | null;
  revealedAt: string | null;
  leaderboard: LeaderboardEntry[];
  serverNow: string;
}

/** Channel `battle:<code>` events. Clients only listen; every change goes through the API. */
export type BattleEvent =
  | { type: 'player_joined'; player: BattlePlayerView }
  | { type: 'player_left'; userId: string }
  | { type: 'question_started'; question: BattleQuestionView }
  | {
      type: 'answer_count';
      index: number;
      count: number;
      total: number;
      /** Who has answered (never what): the live check marks on the avatars. */
      answered: string[];
    }
  | { type: 'question_ended'; reveal: BattleReveal; revealedAt: string }
  | { type: 'leaderboard'; index: number; entries: LeaderboardEntry[] }
  | { type: 'game_over'; entries: LeaderboardEntry[] }
  | { type: 'battle_cancelled' }
  /** Development transport only; Supabase Presence covers this in production. */
  | { type: 'presence'; online: string[] };

export interface BattleCreated {
  code: string;
}

export interface BattleAnswerAccepted {
  index: number;
  selectedIndex: number;
}

export const BATTLE_CODE_PATTERN = new RegExp(`^\\d{${BATTLE_CODE_LENGTH}}$`);

export function isBattleCode(value: string): boolean {
  return BATTLE_CODE_PATTERN.test(value);
}

/** Correct answers score the base plus a speed bonus that falls linearly to 0 at the deadline. */
export function battlePoints(
  isCorrect: boolean,
  elapsedMs: number,
  limitMs: number = BATTLE_QUESTION_TIME_MS,
): number {
  if (!isCorrect) return 0;
  const elapsed = Math.min(Math.max(elapsedMs, 0), limitMs);
  return BATTLE_BASE_POINTS + Math.round(BATTLE_MAX_SPEED_BONUS * (1 - elapsed / limitMs));
}

/** The points multiplier for a correct answer that makes a run of `run` correct in a row. */
export function comboMultiplier(run: number): 1 | 2 | 3 {
  if (run >= BATTLE_COMBO_X3_AT) return 3;
  if (run >= BATTLE_COMBO_X2_AT) return 2;
  return 1;
}

/**
 * Correct answers in a row ending at question `last`, counting back. A wrong answer or a
 * question left unanswered ends the run. `correct` holds the indices answered correctly.
 */
export function comboRun(correct: ReadonlySet<number>, last: number): number {
  let run = 0;
  for (let index = last; index >= 0 && correct.has(index); index -= 1) run += 1;
  return run;
}

/** The longest run of consecutive indices in `correct`. */
export function longestRun(correct: Iterable<number>): number {
  const sorted = [...new Set(correct)].sort((a, b) => a - b);
  let best = 0;
  let run = 0;
  sorted.forEach((index, i) => {
    run = i > 0 && sorted[i - 1] === index - 1 ? run + 1 : 1;
    best = Math.max(best, run);
  });
  return best;
}

/** My own numbers for the final screen of a finished battle. */
export interface MyBattleSummary {
  /** The fastest correct answer, ms; null without a correct answer. */
  fastestMs: number | null;
  bestCombo: number;
  /** My level after this battle and the XP still needed for the next one. */
  level: number;
  xpToNext: number;
  /** All my XP now, and whether this battle took me to a new level. */
  xp: number;
  leveledUp: boolean;
  /** The surprise after a ranked battle, if one fell to me (shown once). */
  rewards: { id: string; kind: 'BONUS_XP' | 'LUCKY_BADGE'; xp: number; seen: boolean }[];
}

export interface RankablePlayer {
  userId: string;
  score: number;
  correctCount: number;
  joinedAt: Date | string;
}

/**
 * Sorted by score, then correct answers; equal results share a place (1, 1, 3).
 * Ties are listed in joining order so the table does not jump around.
 */
export function rankPlayers<T extends RankablePlayer>(players: T[]): (T & { rank: number })[] {
  const sorted = [...players].sort(
    (a, b) =>
      b.score - a.score ||
      b.correctCount - a.correctCount ||
      new Date(a.joinedAt).getTime() - new Date(b.joinedAt).getTime(),
  );
  let rank = 0;
  return sorted.map((player, index) => {
    const previous = sorted[index - 1];
    if (
      !previous ||
      previous.score !== player.score ||
      previous.correctCount !== player.correctCount
    ) {
      rank = index + 1;
    }
    return { ...player, rank };
  });
}

export interface PhaseInput {
  status: BattleStatus;
  currentIndex: number;
  revealedIndex: number;
  questionStartedAt: Date | null;
}

export function battlePhase(battle: PhaseInput, now: Date = new Date()): BattlePhase {
  if (battle.status === 'LOBBY') return 'lobby';
  if (battle.status === 'FINISHED') return 'finished';
  if (battle.status === 'CANCELLED') return 'cancelled';
  if (battle.revealedIndex >= battle.currentIndex) return 'reveal';
  if (battle.questionStartedAt && now < battle.questionStartedAt) return 'countdown';
  return 'question';
}

/** "Jasur T." — enough to recognise classmates on a projector without full surnames. */
export function battleDisplayName(firstName: string, lastName: string | null): string {
  const initial = lastName?.trim().charAt(0);
  return initial ? `${firstName} ${initial}.` : firstName;
}

/** "123456" → "123 456", easier to read aloud and off a projector. */
export function formatBattleCode(code: string): string {
  return `${code.slice(0, 3)} ${code.slice(3)}`;
}

export interface BattleShareLinks {
  web: string;
  /** `t.me/<bot>/<app>?startapp=room_<code>`, when the Mini App is configured. */
  miniApp: string | null;
}

export interface QrMatrix {
  size: number;
  /** SVG path data, one 1×1 square per dark module. */
  path: string;
}
