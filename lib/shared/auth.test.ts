import assert from 'node:assert/strict';
import { test } from 'node:test';
import { safeNextPath } from './auth';

test('after login: a path on this site is kept', () => {
  assert.equal(safeNextPath('/battle/123456?x=1#top'), '/battle/123456?x=1#top');
  assert.equal(safeNextPath('/admin/questions?q=a%09b'), '/admin/questions?q=a%09b');
  assert.equal(safeNextPath(null, '/dashboard'), '/dashboard');
});

test('after login: nothing that a browser would read as another site', () => {
  // Browsers drop tabs and newlines and read "\" as "/", so these all mean "//evil.com".
  for (const next of [
    'https://evil.com',
    '//evil.com',
    '/\\evil.com',
    '/\t/evil.com',
    '/\n/evil.com',
    '/\r\\evil.com',
    '/\t\\evil.com',
  ]) {
    assert.equal(safeNextPath(next, '/dashboard'), '/dashboard', JSON.stringify(next));
  }
});

test('after login: never back to the login page or the API', () => {
  assert.equal(safeNextPath('/login?next=/x', '/dashboard'), '/dashboard');
  assert.equal(safeNextPath('/api/auth/logout', '/dashboard'), '/dashboard');
});
