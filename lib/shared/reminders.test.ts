import assert from 'node:assert/strict';
import { test } from 'node:test';
import { freshStart, monthGoal, nearTopTen, previousMonthRange } from './reminders';

test('Mondays and the 1st start something new', () => {
  assert.deepEqual(freshStart('2026-12-21'), { week: true, month: false });
  assert.deepEqual(freshStart('2026-12-01'), { week: false, month: true });
  assert.deepEqual(freshStart('2027-02-01'), { week: true, month: true });
  assert.deepEqual(freshStart('2026-12-23'), { week: false, month: false });
});

test('the previous month is cut at Tashkent midnight', () => {
  const range = previousMonthRange('2027-01-01');
  assert.equal(range.monthKey, '2026-12');
  assert.equal(range.from.toISOString(), '2026-11-30T19:00:00.000Z');
  assert.equal(range.to.toISOString(), '2026-12-31T19:00:00.000Z');
});

test('the month goal grows a little and has a floor', () => {
  assert.equal(monthGoal(0), 50);
  assert.equal(monthGoal(200), 220);
  assert.equal(monthGoal(213), 240);
});

test('places 11 to 20 with the XP that passes 10th place', () => {
  const rows = Array.from({ length: 25 }, (_, index) => ({ xp: 1000 - index * 10 }));
  const near = nearTopTen(rows);
  assert.equal(near.length, 10);
  assert.deepEqual(near[0] && { place: near[0].place, gap: near[0].gap }, { place: 11, gap: 11 });
  assert.equal(near.at(-1)?.place, 20);
  assert.deepEqual(nearTopTen(rows.slice(0, 9)), []);
});
