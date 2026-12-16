import assert from 'node:assert/strict';
import { test } from 'node:test';
import { competitionRanks, streakBadgeCodes } from './ranking';

test('equal scores share a rank and the next rank skips', () => {
  assert.deepEqual(competitionRanks([90, 80, 80, 70]), [1, 2, 2, 4]);
  assert.deepEqual(competitionRanks([5, 5, 5]), [1, 1, 1]);
  assert.deepEqual(competitionRanks([]), []);
});

test('streak badges unlock at 7 and 30 days', () => {
  assert.deepEqual(streakBadgeCodes(6), []);
  assert.deepEqual(streakBadgeCodes(7), ['STREAK_7']);
  assert.deepEqual(streakBadgeCodes(45), ['STREAK_7', 'STREAK_30']);
});
