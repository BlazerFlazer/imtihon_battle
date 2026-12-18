import { createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from 'node:crypto';

/**
 * Website sign-in with a one-time code from the bot: the pure parts (no database), so they can be
 * unit-tested. The flow lives in login-code-service.ts.
 *
 * 1. The browser asks for a login request: it gets `id` + a secret `nonce` in an httpOnly cookie
 *    and a bot link `t.me/<bot>?start=login_<id>`.
 * 2. The bot, opened from that link, ties the request to the Telegram user and sends a 6-digit
 *    code. Only the code's HMAC is stored.
 * 3. The browser posts the code; it is checked against the request named in its own cookie, so
 *    the code alone is useless elsewhere and each request allows five guesses.
 */

export const LOGIN_START_PREFIX = 'login_';
export const LOGIN_REQUEST_TTL_SECONDS = 10 * 60;
export const LOGIN_CODE_TTL_SECONDS = 5 * 60;
export const LOGIN_CODE_MAX_ATTEMPTS = 5;
export const LOGIN_CODE_LENGTH = 6;

export const LOGIN_REQUEST_COOKIE =
  process.env.NODE_ENV === 'production' ? '__Host-ib_login' : 'ib_login';

const ID_PATTERN = /^[A-Za-z0-9_-]{16}$/;

export interface NewLoginRequest {
  id: string;
  nonce: string;
  nonceHash: string;
  cookieValue: string;
}

export function sha256Hex(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}

/** A fresh request: a 16-character id for the bot link and a 32-character secret for the cookie. */
export function newLoginRequest(): NewLoginRequest {
  const id = randomBytes(12).toString('base64url');
  const nonce = randomBytes(24).toString('base64url');
  return { id, nonce, nonceHash: sha256Hex(nonce), cookieValue: `${id}.${nonce}` };
}

/** "id.nonce" from the cookie, or null when it is not one of ours. */
export function parseLoginCookie(value: string | undefined): { id: string; nonce: string } | null {
  if (!value) return null;
  const [id, nonce, extra] = value.split('.');
  if (extra !== undefined || !id || !nonce || !ID_PATTERN.test(id) || nonce.length !== 32) {
    return null;
  }
  return { id, nonce };
}

/** The request id from a `/start login_<id>` payload. */
export function loginRequestIdFromStart(payload: string): string | null {
  if (!payload.startsWith(LOGIN_START_PREFIX)) return null;
  const id = payload.slice(LOGIN_START_PREFIX.length);
  return ID_PATTERN.test(id) ? id : null;
}

/** Six random digits, leading zeros kept. */
export function newLoginCode(): string {
  return String(randomInt(0, 10 ** LOGIN_CODE_LENGTH)).padStart(LOGIN_CODE_LENGTH, '0');
}

/** Keyed hash of a code for one request: a stolen database row does not reveal the code. */
export function hashLoginCode(secret: string, requestId: string, code: string): string {
  return createHmac('sha256', secret).update(`login:${requestId}:${code}`).digest('hex');
}

export function sameHex(a: string, b: string): boolean {
  const left = Buffer.from(a, 'hex');
  const right = Buffer.from(b, 'hex');
  return left.length === right.length && left.length > 0 && timingSafeEqual(left, right);
}

/** "042917" → "042 917", easier to read off a phone. */
export function formatLoginCode(code: string): string {
  return `${code.slice(0, 3)} ${code.slice(3)}`;
}
