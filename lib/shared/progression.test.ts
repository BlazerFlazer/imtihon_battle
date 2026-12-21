import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  currentStreak,
  freezeAvailable,
  freezeCover,
  nextWeekStart,
  shiftDateKey,
  streakAtRisk,
  tashkentWeekStartKey,
} from './progression';

// 2026-12-16 10:00 in Tashkent (a Wednesday).
const now = new Date('2026-12-16T05:00:00Z');

test('streak stays alive through yesterday and reads 0 after a missed day', () => {
  assert.equal(currentStreak(5, '2026-12-16', now), 5);
  assert.equal(currentStreak(5, new Date('2026-12-15T00:00:00Z'), now), 5);
  // The 15th was missed and this week's freeze is already used.
  assert.equal(currentStreak(5, '2026-12-14', now, '2026-12-14'), 0);
  assert.equal(currentStreak(5, null, now), 0);
});

test('one missed day is covered by the weekly freeze', () => {
  assert.equal(currentStreak(5, '2026-12-14', now), 5);
  assert.equal(currentStreak(5, '2026-12-14', now, '2026-12-07'), 5);
  assert.deepEqual(freezeCover('2026-12-14', '2026-12-16'), ['2026-12-15']);
  assert.deepEqual(freezeCover('2026-12-15', '2026-12-16'), []);
  // Two missed days in the same week need two freezes: the streak ends.
  assert.equal(freezeCover('2026-12-13', '2026-12-16'), null);
  assert.equal(currentStreak(5, '2026-12-13', now), 0);
  // Sunday and Monday belong to different weeks: one freeze each.
  assert.deepEqual(freezeCover('2026-12-12', '2026-12-15'), ['2026-12-13', '2026-12-14']);
  assert.equal(freezeCover('2026-12-12', '2026-12-15', '2026-12-07'), null);
  assert.equal(freezeCover(null, '2026-12-16'), null);
});

test('the freeze comes back every Monday', () => {
  assert.equal(freezeAvailable(null, now), true);
  assert.equal(freezeAvailable('2026-12-07', now), true);
  assert.equal(freezeAvailable('2026-12-14', now), false);
});

test('a streak is at risk only when it is alive and today is still empty', () => {
  assert.equal(streakAtRisk(5, '2026-12-15', now), true);
  assert.equal(streakAtRisk(5, '2026-12-16', now), false);
  assert.equal(streakAtRisk(5, '2026-12-14', now), true);
  assert.equal(streakAtRisk(5, '2026-12-10', now), false);
});

test('Tashkent calendar: day after 19:00 UTC is already tomorrow', () => {
  const lateEvening = new Date('2026-12-15T19:30:00Z'); // 00:30 on the 16th in Tashkent
  assert.equal(currentStreak(3, '2026-12-15', lateEvening), 3);
  assert.equal(streakAtRisk(3, '2026-12-15', lateEvening), true);
});

test('weeks start on Monday in Tashkent', () => {
  assert.equal(tashkentWeekStartKey(now), '2026-12-14');
  assert.equal(nextWeekStart(now).toISOString(), '2026-12-20T19:00:00.000Z');
  assert.equal(shiftDateKey('2026-12-31', 1), '2027-01-01');
});
