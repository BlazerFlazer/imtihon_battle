import { shiftDateKey, weekStartOfKey } from './progression';
import { competitionRanks } from './ranking';

/** Places just under the top 10 that the weekly reminder goes to. */
export const TOURNAMENT_REMINDER_PLACES = { from: 11, to: 20 } as const;
/** A new month's suggested goal never drops below this many questions. */
export const MONTH_GOAL_MIN = 50;

/** What a Tashkent day starts: a new week (Monday), a new month (the 1st), both or neither. */
export function freshStart(dateKey: string): { week: boolean; month: boolean } {
  return { week: weekStartOfKey(dateKey) === dateKey, month: dateKey.endsWith('-01') };
}

/** The Tashkent calendar month before the one `dateKey` is in, as [from, to) instants. */
export function previousMonthRange(dateKey: string): { from: Date; to: Date; monthKey: string } {
  const firstOfThis = `${dateKey.slice(0, 7)}-01`;
  const firstOfPrevious = `${shiftDateKey(firstOfThis, -1).slice(0, 7)}-01`;
  return {
    // Tashkent is UTC+5 all year (no daylight saving).
    from: new Date(`${firstOfPrevious}T00:00:00+05:00`),
    to: new Date(`${firstOfThis}T00:00:00+05:00`),
    monthKey: firstOfPrevious.slice(0, 7),
  };
}

/** A new month's goal: a tenth more than last month, in tens, and at least MONTH_GOAL_MIN. */
export function monthGoal(lastMonthQuestions: number): number {
  return Math.max(MONTH_GOAL_MIN, Math.ceil((lastMonthQuestions * 11) / 100) * 10);
}

/**
 * Players placed 11th to 20th in the weekly ranking (rows sorted by XP, highest first), each
 * with the XP they need to pass 10th place. Ties share a place, as in the ranking itself.
 */
export function nearTopTen<T extends { xp: number }>(
  rows: T[],
): { row: T; place: number; gap: number }[] {
  const tenth = rows[9];
  if (!tenth) return [];
  const places = competitionRanks(rows.map((row) => row.xp));
  return rows
    .slice(0, TOURNAMENT_REMINDER_PLACES.to)
    .map((row, index) => ({
      row,
      place: places[index] ?? index + 1,
      gap: tenth.xp - row.xp + 1,
    }))
    .filter(({ place }) => place >= TOURNAMENT_REMINDER_PLACES.from);
}
