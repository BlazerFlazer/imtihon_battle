import assert from 'node:assert/strict';
import { test } from 'node:test';
import { activityLevel, activityRange, fillActivity } from './activity';

test('range starts on a Monday and ends on the Sunday of this week', () => {
  // 2026-12-14 is a Monday.
  assert.deepEqual(activityRange('2026-12-14', 1), { from: '2026-12-14', to: '2026-12-20' });
  // 2026-12-17 is a Thursday.
  assert.deepEqual(activityRange('2026-12-17', 2), { from: '2026-12-07', to: '2026-12-20' });
});

test('fill gives a full grid with counts in place', () => {
  const days = fillActivity(new Map([['2026-12-15', 4]]), '2026-12-17', 26);
  assert.equal(days.length, 26 * 7);
  assert.equal(days.find((day) => day.date === '2026-12-15')?.count, 4);
  assert.equal(days.at(-1)?.date, '2026-12-20');
});

test('levels are quartiles of the busiest day', () => {
  assert.equal(activityLevel(0, 20), 0);
  assert.equal(activityLevel(1, 20), 1);
  assert.equal(activityLevel(6, 20), 2);
  assert.equal(activityLevel(11, 20), 3);
  assert.equal(activityLevel(20, 20), 4);
});
