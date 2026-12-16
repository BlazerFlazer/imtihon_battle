import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseCsv, rowsToObjects, toCsv, IMPORT_EXAMPLE } from './import-format';

test('CSV with quotes, commas and newlines round-trips', () => {
  const csv = toCsv([IMPORT_EXAMPLE, { ...IMPORT_EXAMPLE, text_uz: 'a, "b"\nc' }]);
  const rows = rowsToObjects(parseCsv(csv));
  assert.equal(rows.length, 2);
  assert.equal(rows[0]?.correct, 'C');
  assert.equal(rows[1]?.text_uz, 'a, "b"\nc');
});

test('semicolon CSV from Excel is detected', () => {
  const rows = rowsToObjects(parseCsv('topic;correct\r\nx/y/z;B\r\n'));
  assert.deepEqual(rows, [{ topic: 'x/y/z', correct: 'B' }]);
});
