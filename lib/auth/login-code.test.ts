import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  formatLoginCode,
  hashLoginCode,
  loginRequestIdFromStart,
  newLoginCode,
  newLoginRequest,
  parseLoginCookie,
  sameHex,
  sha256Hex,
} from './login-code';

describe('login code', () => {
  it('creates a request whose cookie parses back and whose nonce matches the stored hash', () => {
    const request = newLoginRequest();
    assert.match(request.id, /^[A-Za-z0-9_-]{16}$/);
    const parsed = parseLoginCookie(request.cookieValue);
    assert.deepEqual(parsed, { id: request.id, nonce: request.nonce });
    assert.ok(sameHex(sha256Hex(parsed!.nonce), request.nonceHash));
  });

  it('rejects malformed cookies', () => {
    for (const value of [undefined, '', 'abc', 'a.b', `${'a'.repeat(16)}.short`, 'x.y.z']) {
      assert.equal(parseLoginCookie(value), null);
    }
  });

  it('reads the request id only from a well-formed start payload', () => {
    assert.equal(loginRequestIdFromStart('login_ABCDEFGHijklmn01'), 'ABCDEFGHijklmn01');
    assert.equal(loginRequestIdFromStart('login_short'), null);
    assert.equal(loginRequestIdFromStart('room_123456'), null);
  });

  it('makes six-digit codes', () => {
    for (let i = 0; i < 200; i++) assert.match(newLoginCode(), /^\d{6}$/);
    assert.equal(formatLoginCode('042917'), '042 917');
  });

  it('binds the code hash to the secret, the request and the code', () => {
    const hash = hashLoginCode('secret', 'req1', '123456');
    assert.ok(sameHex(hash, hashLoginCode('secret', 'req1', '123456')));
    assert.ok(!sameHex(hash, hashLoginCode('secret', 'req1', '123457')));
    assert.ok(!sameHex(hash, hashLoginCode('secret', 'req2', '123456')));
    assert.ok(!sameHex(hash, hashLoginCode('other', 'req1', '123456')));
    assert.ok(!sameHex(hash, ''));
  });
});
