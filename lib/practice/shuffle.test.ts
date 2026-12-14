import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { optionOrder, toDisplayIndex, toOriginalIndex } from './shuffle';

describe('optionOrder', () => {
  it('is a permutation of 0..3', () => {
    for (let i = 0; i < 200; i += 1) {
      assert.deepEqual([...optionOrder(`attempt-${i}`, 'q1')].sort(), [0, 1, 2, 3]);
    }
  });

  it('is stable for the same attempt and question', () => {
    assert.deepEqual(optionOrder('a1', 'q1'), optionOrder('a1', 'q1'));
  });

  it('spreads the correct answer over all positions', () => {
    const positions = [0, 0, 0, 0];
    for (let i = 0; i < 2000; i += 1) {
      const order = optionOrder(`attempt-${i}`, 'question');
      positions[toDisplayIndex(order, 0)]! += 1;
    }
    for (const count of positions) assert.ok(count > 350 && count < 650, `uneven: ${positions}`);
  });

  it('maps display and original indices both ways', () => {
    const order = optionOrder('a2', 'q9');
    for (let display = 0; display < 4; display += 1) {
      assert.equal(toDisplayIndex(order, toOriginalIndex(order, display)), display);
    }
    assert.throws(() => toOriginalIndex(order, 4));
  });
});
