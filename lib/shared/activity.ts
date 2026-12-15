import type { ActivityDay } from './profile';

const DAY_MS = 24 * 60 * 60 * 1000;

function keyToUtc(key: string): number {
  return Date.parse(`${key}T00:00:00Z`);
}

function utcToKey(ms: number): string {
  return new Date(ms).toISOString().slice(0, 10);
}

/**
 * Every day from the Monday `weeks - 1` weeks before `todayKey` up to the Sunday of the current
 * week, so the heatmap is a full grid. Days after today get count 0 and are drawn empty.
 */
export function activityRange(todayKey: string, weeks: number): { from: string; to: string } {
  const today = keyToUtc(todayKey);
  const weekday = (new Date(today).getUTCDay() + 6) % 7; // Monday = 0
  const monday = today - weekday * DAY_MS;
  return {
    from: utcToKey(monday - (weeks - 1) * 7 * DAY_MS),
    to: utcToKey(monday + 6 * DAY_MS),
  };
}

export function fillActivity(
  counts: ReadonlyMap<string, number>,
  todayKey: string,
  weeks: number,
): ActivityDay[] {
  const { from, to } = activityRange(todayKey, weeks);
  const days: ActivityDay[] = [];
  for (let ms = keyToUtc(from); ms <= keyToUtc(to); ms += DAY_MS) {
    const date = utcToKey(ms);
    days.push({ date, count: counts.get(date) ?? 0 });
  }
  return days;
}

/** 0 = no activity, 1–4 = quartiles of the user's own busiest day. */
export function activityLevel(count: number, max: number): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0 || max <= 0) return 0;
  const ratio = count / max;
  if (ratio > 0.75) return 4;
  if (ratio > 0.5) return 3;
  if (ratio > 0.25) return 2;
  return 1;
}
