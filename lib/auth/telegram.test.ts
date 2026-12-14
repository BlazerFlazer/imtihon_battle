import assert from 'node:assert/strict';
import { createHash, createHmac } from 'node:crypto';
import { describe, it } from 'node:test';
import { verifyInitData, verifyLoginWidget } from './telegram';

const BOT_TOKEN = '123456789:AAHdqTcvCH1vGWJxfSeofSAs0K5PALDsaw';
const OTHER_TOKEN = '987654321:BBHdqTcvCH1vGWJxfSeofSAs0K5PALDsaw';
const NOW = new Date('2026-12-14T12:00:00Z');
const nowSeconds = Math.floor(NOW.getTime() / 1000);

function checkString(entries: [string, string][]): string {
  return entries
    .filter(([key]) => key !== 'hash')
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([key, value]) => `${key}=${value}`)
    .join('\n');
}

function signWidget(fields: Record<string, string | number>, token = BOT_TOKEN) {
  const secret = createHash('sha256').update(token).digest();
  const entries = Object.entries(fields).map(([k, v]) => [k, String(v)] as [string, string]);
  return {
    ...fields,
    hash: createHmac('sha256', secret).update(checkString(entries)).digest('hex'),
  };
}

function signInitData(fields: Record<string, string>, token = BOT_TOKEN): string {
  const secret = createHmac('sha256', 'WebAppData').update(token).digest();
  const hash = createHmac('sha256', secret)
    .update(checkString(Object.entries(fields)))
    .digest('hex');
  return new URLSearchParams({ ...fields, hash }).toString();
}

const widgetUser = {
  id: 5_000_000_001,
  first_name: 'Madina',
  last_name: 'Karimova',
  username: 'madina',
  photo_url: 'https://t.me/i/userpic/320/madina.jpg',
  auth_date: nowSeconds - 60,
};

const initDataFields = {
  query_id: 'AAHdF6IQAAAAAN0XohDhrOrc',
  user: JSON.stringify({
    id: 5_000_000_001,
    first_name: 'Jasur',
    username: 'jasur',
    language_code: 'ru',
  }),
  auth_date: String(nowSeconds - 60),
  start_param: 'room_123456',
  signature: 'aGVsbG8td29ybGQtc2lnbmF0dXJl',
};

describe('verifyLoginWidget', () => {
  it('accepts a correctly signed, fresh payload', () => {
    const result = verifyLoginWidget(signWidget(widgetUser), BOT_TOKEN, NOW);
    assert.equal(result.ok, true);
    assert.ok(result.ok);
    assert.equal(result.value.telegramId, 5_000_000_001n);
    assert.equal(result.value.firstName, 'Madina');
    assert.equal(result.value.username, 'madina');
  });

  it('accepts payloads without optional fields', () => {
    const minimal = { id: 42, first_name: 'Ali', auth_date: nowSeconds };
    assert.equal(verifyLoginWidget(signWidget(minimal), BOT_TOKEN, NOW).ok, true);
  });

  it('rejects a payload signed by another bot', () => {
    const result = verifyLoginWidget(signWidget(widgetUser, OTHER_TOKEN), BOT_TOKEN, NOW);
    assert.deepEqual(result, { ok: false, reason: 'BAD_SIGNATURE' });
  });

  it('rejects a tampered field', () => {
    const tampered = { ...signWidget(widgetUser), id: 1 };
    assert.deepEqual(verifyLoginWidget(tampered, BOT_TOKEN, NOW), {
      ok: false,
      reason: 'BAD_SIGNATURE',
    });
  });

  it('rejects an injected extra field', () => {
    const injected = { ...signWidget(widgetUser), role: 'ADMIN' };
    assert.deepEqual(verifyLoginWidget(injected, BOT_TOKEN, NOW), {
      ok: false,
      reason: 'BAD_SIGNATURE',
    });
  });

  it('rejects payloads older than 24 hours', () => {
    const old = signWidget({ ...widgetUser, auth_date: nowSeconds - 24 * 3600 - 1 });
    assert.deepEqual(verifyLoginWidget(old, BOT_TOKEN, NOW), { ok: false, reason: 'EXPIRED' });
  });

  it('rejects auth_date from the future', () => {
    const future = signWidget({ ...widgetUser, auth_date: nowSeconds + 600 });
    assert.deepEqual(verifyLoginWidget(future, BOT_TOKEN, NOW), { ok: false, reason: 'EXPIRED' });
  });

  it('rejects malformed payloads', () => {
    assert.deepEqual(verifyLoginWidget({ id: 1 }, BOT_TOKEN, NOW), {
      ok: false,
      reason: 'MALFORMED',
    });
    const badHash = { ...widgetUser, hash: 'zz' };
    assert.deepEqual(verifyLoginWidget(badHash, BOT_TOKEN, NOW), {
      ok: false,
      reason: 'MALFORMED',
    });
  });
});

describe('verifyInitData', () => {
  it('accepts correctly signed initData and returns user and start_param', () => {
    const result = verifyInitData(signInitData(initDataFields), BOT_TOKEN, NOW);
    assert.ok(result.ok);
    assert.equal(result.value.user.telegramId, 5_000_000_001n);
    assert.equal(result.value.user.firstName, 'Jasur');
    assert.equal(result.value.user.languageCode, 'ru');
    assert.equal(result.value.startParam, 'room_123456');
  });

  it('rejects initData signed with the Login Widget key', () => {
    // Same token, wrong derivation: SHA256(token) instead of HMAC("WebAppData", token).
    const secret = createHash('sha256').update(BOT_TOKEN).digest();
    const hash = createHmac('sha256', secret)
      .update(checkString(Object.entries(initDataFields)))
      .digest('hex');
    const raw = new URLSearchParams({ ...initDataFields, hash }).toString();
    assert.deepEqual(verifyInitData(raw, BOT_TOKEN, NOW), { ok: false, reason: 'BAD_SIGNATURE' });
  });

  it('rejects a swapped user object', () => {
    const params = new URLSearchParams(signInitData(initDataFields));
    params.set('user', JSON.stringify({ id: 1, first_name: 'Hacker' }));
    assert.deepEqual(verifyInitData(params.toString(), BOT_TOKEN, NOW), {
      ok: false,
      reason: 'BAD_SIGNATURE',
    });
  });

  it('rejects initData from another bot', () => {
    const raw = signInitData(initDataFields, OTHER_TOKEN);
    assert.deepEqual(verifyInitData(raw, BOT_TOKEN, NOW), { ok: false, reason: 'BAD_SIGNATURE' });
  });

  it('rejects expired initData', () => {
    const raw = signInitData({ ...initDataFields, auth_date: String(nowSeconds - 25 * 3600) });
    assert.deepEqual(verifyInitData(raw, BOT_TOKEN, NOW), { ok: false, reason: 'EXPIRED' });
  });

  it('rejects garbage', () => {
    assert.deepEqual(verifyInitData('not-init-data', BOT_TOKEN, NOW), {
      ok: false,
      reason: 'MALFORMED',
    });
    assert.deepEqual(verifyInitData('', BOT_TOKEN, NOW), { ok: false, reason: 'MALFORMED' });
  });

  it('rejects a signed payload whose user is not valid JSON', () => {
    const raw = signInitData({ ...initDataFields, user: '{oops' });
    assert.deepEqual(verifyInitData(raw, BOT_TOKEN, NOW), { ok: false, reason: 'MALFORMED' });
  });
});
