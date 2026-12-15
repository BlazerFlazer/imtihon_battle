import assert from 'node:assert/strict';
import { test } from 'node:test';
import { battleDisplayName, battlePhase, battlePoints, isBattleCode, rankPlayers } from './battle';
import { battleXp } from './progression';

test('points: base for a correct answer plus a speed bonus that reaches 0 at the deadline', () => {
  assert.equal(battlePoints(true, 0), 1000);
  assert.equal(battlePoints(true, 7_500), 750);
  assert.equal(battlePoints(true, 15_000), 500);
  assert.equal(battlePoints(true, 99_000), 500);
  assert.equal(battlePoints(true, -50), 1000);
  assert.equal(battlePoints(false, 0), 0);
});

test('ranking: score, then correct answers; ties share a place', () => {
  const ranked = rankPlayers([
    { userId: 'a', score: 900, correctCount: 1, joinedAt: '2026-01-01T00:00:03Z' },
    { userId: 'b', score: 1500, correctCount: 2, joinedAt: '2026-01-01T00:00:01Z' },
    { userId: 'c', score: 900, correctCount: 1, joinedAt: '2026-01-01T00:00:02Z' },
    { userId: 'd', score: 900, correctCount: 2, joinedAt: '2026-01-01T00:00:04Z' },
    { userId: 'e', score: 0, correctCount: 0, joinedAt: '2026-01-01T00:00:00Z' },
  ]);
  assert.deepEqual(
    ranked.map((p) => [p.userId, p.rank]),
    [
      ['b', 1],
      ['d', 2],
      ['c', 3],
      ['a', 3],
      ['e', 5],
    ],
  );
});

test('phase follows server time and the reveal marker', () => {
  const base = { status: 'IN_PROGRESS' as const, currentIndex: 2, revealedIndex: 1 };
  const startsAt = new Date('2026-01-01T00:00:10Z');
  assert.equal(
    battlePhase({ ...base, questionStartedAt: startsAt }, new Date('2026-01-01T00:00:09Z')),
    'countdown',
  );
  assert.equal(
    battlePhase({ ...base, questionStartedAt: startsAt }, new Date('2026-01-01T00:00:11Z')),
    'question',
  );
  assert.equal(battlePhase({ ...base, revealedIndex: 2, questionStartedAt: startsAt }), 'reveal');
  assert.equal(battlePhase({ ...base, status: 'LOBBY', questionStartedAt: null }), 'lobby');
  assert.equal(battlePhase({ ...base, status: 'FINISHED', questionStartedAt: null }), 'finished');
});

test('battle XP: no ranking XP alone, podium bonus from three players', () => {
  assert.deepEqual(battleXp(5000, 1, 1), { xp: 100, rankedXp: 0 });
  assert.deepEqual(battleXp(5000, 1, 2), { xp: 100, rankedXp: 100 });
  assert.deepEqual(battleXp(5000, 1, 3), { xp: 150, rankedXp: 150 });
  assert.deepEqual(battleXp(5000, 3, 3), { xp: 120, rankedXp: 120 });
  assert.deepEqual(battleXp(5000, 4, 10), { xp: 100, rankedXp: 100 });
});

test('codes and display names', () => {
  assert.ok(isBattleCode('012345'));
  assert.ok(!isBattleCode('12345'));
  assert.ok(!isBattleCode('12345a'));
  assert.equal(battleDisplayName('Jasur', 'Toʻxtayev'), 'Jasur T.');
  assert.equal(battleDisplayName('Ali', null), 'Ali');
});
