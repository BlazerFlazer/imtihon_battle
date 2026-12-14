import assert from 'node:assert/strict';
import { test } from 'node:test';
import { splitSteps } from './solution-steps';

test('splits numbered steps', () => {
  assert.deepEqual(splitSteps('1) a = 1. 2) b = 2. 3) Javob 3.'), ['a = 1.', 'b = 2.', 'Javob 3.']);
});

test('keeps "(x − 4)" inside a step', () => {
  assert.deepEqual(splitSteps('1) 3x(x − 4) = 0. 2) (x − 2) = 0 emas.'), [
    '3x(x − 4) = 0.',
    '(x − 2) = 0 emas.',
  ]);
});

test('plain text without step markers stays plain', () => {
  assert.equal(splitSteps('3x² − 12x = 0, 3x(x − 4) = 0, x = 0 yoki x = 4.'), null);
});

test('out-of-order numbers are not treated as steps', () => {
  assert.equal(splitSteps('1) birinchi. 3) uchinchi.'), null);
  assert.equal(splitSteps('1) faqat bitta qadam.'), null);
});
