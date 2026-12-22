import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { BattleSnapshot } from '@/lib/shared/battle';
import { mergeSnapshot } from './state';

const base: BattleSnapshot = {
  code: '123456',
  status: 'IN_PROGRESS',
  phase: 'question',
  hostName: 'Host',
  isHost: false,
  isPlayer: true,
  joinable: false,
  title: null,
  subjectTitle: { uz: 'Matematika' },
  topicTitle: null,
  questionCount: 5,
  questionTimeMs: 15_000,
  currentIndex: 1,
  players: [],
  question: null,
  answerCount: 0,
  answeredIds: [],
  myAnswer: null,
  reveal: null,
  revealedAt: null,
  leaderboard: [],
  serverNow: '2026-01-01T00:00:00.000Z',
};

test('a snapshot fetched before my answer does not take the answer back', () => {
  const local = {
    ...base,
    myAnswer: { index: 1, selectedIndex: 2 },
    answerCount: 2,
    answeredIds: ['a', 'b'],
  };
  const merged = mergeSnapshot(local, { ...base, answerCount: 1, answeredIds: ['a'] });
  assert.deepEqual(merged.myAnswer, { index: 1, selectedIndex: 2 });
  assert.equal(merged.answerCount, 2);
  assert.deepEqual(merged.answeredIds, ['a', 'b']);
});

test('the server has the last word on what I chose', () => {
  const local = { ...base, myAnswer: { index: 1, selectedIndex: 2 } };
  const merged = mergeSnapshot(local, { ...base, myAnswer: { index: 1, selectedIndex: 0 } });
  assert.deepEqual(merged.myAnswer, { index: 1, selectedIndex: 0 });
});

test('a newer question starts clean, an older snapshot is ignored', () => {
  const local = { ...base, myAnswer: { index: 1, selectedIndex: 2 }, answerCount: 3 };
  const later = { ...base, currentIndex: 2 };
  assert.equal(mergeSnapshot(local, later), later);
  assert.equal(mergeSnapshot(local, { ...base, currentIndex: 0 }), local);
});
