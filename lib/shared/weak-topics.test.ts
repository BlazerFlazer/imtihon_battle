import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isStrongTopic, isWeakTopic, rankWeakTopics } from './weak-topics';

test('weak needs at least 5 answers and accuracy below 70 %', () => {
  assert.equal(isWeakTopic({ correct: 0, total: 4 }), false);
  assert.equal(isWeakTopic({ correct: 3, total: 5 }), true);
  assert.equal(isWeakTopic({ correct: 7, total: 10 }), false);
  assert.equal(isWeakTopic({ correct: 69, total: 100 }), true);
});

test('strong is the complement once there are enough answers', () => {
  assert.equal(isStrongTopic({ correct: 7, total: 10 }), true);
  assert.equal(isStrongTopic({ correct: 4, total: 4 }), false);
});

test('freshest mistake first, then lower accuracy', () => {
  const day = (d: number) => new Date(Date.UTC(2026, 11, d));
  const ranked = rankWeakTopics([
    { id: 'old', correct: 1, total: 10, lastWrongAt: day(1) },
    { id: 'fresh', correct: 6, total: 10, lastWrongAt: day(10) },
    { id: 'none-low', correct: 1, total: 10, lastWrongAt: null },
    { id: 'none-high', correct: 5, total: 10, lastWrongAt: null },
  ]);
  assert.deepEqual(
    ranked.map((item) => item.id),
    ['fresh', 'old', 'none-low', 'none-high'],
  );
});
