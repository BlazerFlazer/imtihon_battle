import type { Locale } from './constants';

export type Role = 'STUDENT' | 'ADMIN';

/** What the client may know about the signed-in user. Never includes secrets or answer data. */
export interface SessionUser {
  id: string;
  /** Telegram ids exceed 2^53 in theory, so they travel as strings. */
  telegramId: string;
  firstName: string;
  lastName: string | null;
  username: string | null;
  photoUrl: string | null;
  language: Locale;
  role: Role;
  isPro: boolean;
  proUntil: string | null;
  xp: number;
  level: number;
  streak: number;
}

/** Machine-readable error codes returned by the API as `{ error: { code, message } }`. */
export const API_ERROR_CODES = [
  'BAD_REQUEST',
  'UNAUTHORIZED',
  'FORBIDDEN',
  'BANNED',
  'NOT_FOUND',
  'TELEGRAM_AUTH_INVALID',
  'TELEGRAM_AUTH_EXPIRED',
  'LOGIN_CODE_WRONG',
  'LOGIN_CODE_EXPIRED',
  'LOGIN_CODE_TOO_MANY',
  'RATE_LIMITED',
  'PRO_REQUIRED',
  'DAILY_LIMIT',
  'ATTEMPT_FINISHED',
  'NO_WEAK_TOPICS',
  'PAYMENT_PENDING',
  'RECEIPT_INVALID',
  'RECEIPT_TOO_LARGE',
  'PAYMENTS_UNAVAILABLE',
  'NOT_ENOUGH_QUESTIONS',
  'TOO_MANY_BATTLES',
  'BATTLE_FULL',
  'BATTLE_CLOSED',
  'NOT_IN_BATTLE',
  'NO_PLAYERS',
  'QUESTION_CLOSED',
  'ALREADY_ANSWERED',
  'NOT_ANSWERED',
  'TITLE_NOT_OWNED',
  'GIFT_NOT_AVAILABLE',
  'TOO_EARLY',
  'SELF_INVITE',
  'FRIEND_LIMIT',
  'NOT_OPPONENT',
  'SERVER_MISCONFIGURED',
  'INTERNAL',
] as const;
export type ApiErrorCode = (typeof API_ERROR_CODES)[number];

export interface ApiErrorBody {
  error: { code: ApiErrorCode; message: string };
}

/**
 * Where to go after login. Only same-site paths are allowed, so `?next=` can't become an open redirect.
 */
export function safeNextPath(next: string | null | undefined, fallback = '/'): string {
  if (!next || !next.startsWith('/') || next.startsWith('//')) return fallback;
  // Browsers drop tabs and newlines from an address and read "\" as "/": "/<tab>/evil.com" is a
  // link to evil.com. No path of ours has any of them.
  if (/[\u0000-\u001f\u007f\\]/.test(next)) return fallback;
  if (next.startsWith('/login') || next.startsWith('/api/')) return fallback;
  return next;
}
