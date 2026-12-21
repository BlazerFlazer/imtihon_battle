import {
  APP_TIMEZONE,
  BATTLE_PODIUM_MIN_PLAYERS,
  BATTLE_PODIUM_XP_BONUS,
  BATTLE_POINTS_PER_XP,
  BATTLE_RANKED_MIN_PLAYERS,
  LEVEL_XP_STEP,
  RANKED_PRACTICE_QUESTIONS_PER_DAY,
  XP_PRACTICE_CORRECT,
  XP_PRACTICE_WRONG,
} from './constants';
import { tashkentDateKey } from './format';

/** Total XP required to reach `level` (level 1 needs 0). */
export function xpForLevel(level: number): number {
  return (LEVEL_XP_STEP * level * (level - 1)) / 2;
}

export function levelForXp(xp: number): number {
  // Inverse of xpForLevel, then corrected for floating-point edges.
  let level = Math.max(1, Math.floor((1 + Math.sqrt(1 + (8 * xp) / LEVEL_XP_STEP)) / 2));
  while (xpForLevel(level + 1) <= xp) level += 1;
  while (level > 1 && xpForLevel(level) > xp) level -= 1;
  return level;
}

export function levelProgress(xp: number): { level: number; current: number; needed: number } {
  const level = levelForXp(xp);
  const floor = xpForLevel(level);
  return { level, current: xp - floor, needed: xpForLevel(level + 1) - floor };
}

/**
 * XP for one practice answer. `answeredTodayBefore` is how many practice questions the user
 * had already answered today; only the first RANKED_PRACTICE_QUESTIONS_PER_DAY count for ranking.
 */
export function practiceAnswerXp(isCorrect: boolean, answeredTodayBefore: number) {
  const xp = isCorrect ? XP_PRACTICE_CORRECT : XP_PRACTICE_WRONG;
  const ranked = answeredTodayBefore < RANKED_PRACTICE_QUESTIONS_PER_DAY;
  return { xp, rankedXp: ranked ? xp : 0 };
}

/**
 * XP for a finished battle. `place` is 1-based. Ranking XP needs at least two players and the
 * podium bonus at least three, so playing alone cannot climb the ranking.
 */
export function battleXp(
  points: number,
  place: number,
  playerCount: number,
): { xp: number; rankedXp: number } {
  const bonus =
    playerCount >= BATTLE_PODIUM_MIN_PLAYERS ? (BATTLE_PODIUM_XP_BONUS[place - 1] ?? 0) : 0;
  const xp = Math.floor(points / BATTLE_POINTS_PER_XP) + bonus;
  return { xp, rankedXp: playerCount >= BATTLE_RANKED_MIN_PLAYERS ? xp : 0 };
}

/** Monday of the Tashkent week containing `date`, as YYYY-MM-DD. */
export function tashkentWeekStartKey(date: Date = new Date()): string {
  const day = new Date(`${tashkentDateKey(date)}T00:00:00Z`);
  const weekday = new Intl.DateTimeFormat('en-US', {
    timeZone: APP_TIMEZONE,
    weekday: 'short',
  }).format(date);
  const offset = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(weekday);
  day.setUTCDate(day.getUTCDate() - Math.max(0, offset));
  return day.toISOString().slice(0, 10);
}

/** YYYY-MM-DD → Date at UTC midnight, the value Prisma expects for @db.Date columns. */
export function dateKeyToDate(key: string): Date {
  return new Date(`${key}T00:00:00Z`);
}

/** A YYYY-MM-DD key moved by `days` (negative = earlier). */
export function shiftDateKey(key: string, days: number): string {
  const date = dateKeyToDate(key);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

function toDateKey(value: Date | string | null): string | null {
  if (value === null) return null;
  return typeof value === 'string' ? value.slice(0, 10) : value.toISOString().slice(0, 10);
}

/** Monday (YYYY-MM-DD) of the week containing the day `key`. */
export function weekStartOfKey(key: string): string {
  const date = dateKeyToDate(key);
  const offset = (date.getUTCDay() + 6) % 7; // Monday = 0
  date.setUTCDate(date.getUTCDate() - offset);
  return date.toISOString().slice(0, 10);
}

/**
 * The missed days between the last active day and today that streak freezes would cover, or
 * null when they cannot: each week has one freeze, and freezes are used in date order, so every
 * missed day needs a week of its own after `lastFreezeWeek`. Empty when nothing was missed.
 */
export function freezeCover(
  lastActive: Date | string | null,
  today: string,
  lastFreezeWeek: Date | string | null = null,
): string[] | null {
  const last = toDateKey(lastActive);
  if (!last) return null;
  const missed: string[] = [];
  for (let day = shiftDateKey(last, 1); day < today; day = shiftDateKey(day, 1)) {
    missed.push(day);
    if (missed.length > 7) return null;
  }
  let usedWeek = toDateKey(lastFreezeWeek);
  for (const day of missed) {
    const week = weekStartOfKey(day);
    if (usedWeek !== null && week <= usedWeek) return null;
    usedWeek = week;
  }
  return missed;
}

/**
 * The streak as it stands today. The stored number is only updated on activity, so a run that
 * ended reads as 0 without a nightly job. Days a weekly freeze can still cover keep it alive.
 */
export function currentStreak(
  streak: number,
  lastActiveDate: Date | string | null,
  now: Date = new Date(),
  lastFreezeWeek: Date | string | null = null,
): number {
  if (!toDateKey(lastActiveDate)) return 0;
  return freezeCover(lastActiveDate, tashkentDateKey(now), lastFreezeWeek) ? streak : 0;
}

/** True when the user has a streak going but has not been active yet today. */
export function streakAtRisk(
  streak: number,
  lastActiveDate: Date | string | null,
  now: Date = new Date(),
  lastFreezeWeek: Date | string | null = null,
): boolean {
  const last = toDateKey(lastActiveDate);
  return (
    currentStreak(streak, lastActiveDate, now, lastFreezeWeek) > 0 && last !== tashkentDateKey(now)
  );
}

/** Whether this week's freeze is still unused (a missed day this week would be covered). */
export function freezeAvailable(
  lastFreezeWeek: Date | string | null,
  now: Date = new Date(),
): boolean {
  const used = toDateKey(lastFreezeWeek);
  return used === null || used < tashkentWeekStartKey(now);
}

/** Next Monday 00:00 in Tashkent: when the weekly ranking starts over. */
export function nextWeekStart(now: Date = new Date()): Date {
  const monday = shiftDateKey(tashkentWeekStartKey(now), 7);
  // Tashkent is UTC+5 all year.
  return new Date(`${monday}T00:00:00+05:00`);
}
