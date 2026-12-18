import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GUEST_QUESTION_SECONDS, guestAnswerSchema } from './guest-question';
import { BATTLE_QUESTION_TIME_MS } from './constants';

test('a guest answer is one of the four options or null for a timeout', () => {
  for (const answer of [0, 1, 2, 3, null]) {
    assert.equal(guestAnswerSchema.safeParse({ questionId: 'q1', answer }).success, true);
  }
});

test('a guest answer outside A–D or of the wrong type is refused', () => {
  for (const answer of [-1, 4, 1.5, '1', undefined]) {
    assert.equal(guestAnswerSchema.safeParse({ questionId: 'q1', answer }).success, false);
  }
  assert.equal(guestAnswerSchema.safeParse({ questionId: '', answer: 0 }).success, false);
  assert.equal(
    guestAnswerSchema.safeParse({ questionId: 'x'.repeat(65), answer: 0 }).success,
    false,
  );
});

test('the landing question gets the same time as a battle round', () => {
  assert.equal(GUEST_QUESTION_SECONDS * 1000, BATTLE_QUESTION_TIME_MS);
});
