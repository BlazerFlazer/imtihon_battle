import {
  APP_TIMEZONE,
  BATTLE_PODIUM_XP_BONUS,
  BATTLE_POINTS_PER_XP,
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

/** Battle XP always counts for ranking. `place` is 1-based. */
export function battleXp(points: number, place: number): number {
  const bonus = BATTLE_PODIUM_XP_BONUS[place - 1] ?? 0;
  return Math.floor(points / BATTLE_POINTS_PER_XP) + bonus;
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
