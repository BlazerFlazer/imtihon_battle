import 'server-only';
import { db } from '@/lib/db';
import { serverEnv } from '@/lib/env.server';
import {
  hashLoginCode,
  LOGIN_CODE_MAX_ATTEMPTS,
  LOGIN_CODE_TTL_SECONDS,
  LOGIN_REQUEST_TTL_SECONDS,
  newLoginCode,
  newLoginRequest,
  parseLoginCookie,
  sameHex,
  sha256Hex,
} from './login-code';

/** Starts a sign-in for this browser. Returns the cookie value and the request id for the bot link. */
export async function startLoginRequest(): Promise<{ id: string; cookieValue: string }> {
  const now = Date.now();
  // Housekeeping: nothing here matters after a day.
  await db.loginRequest.deleteMany({ where: { createdAt: { lt: new Date(now - 86_400_000) } } });
  const request = newLoginRequest();
  await db.loginRequest.create({
    data: {
      id: request.id,
      nonceHash: request.nonceHash,
      expiresAt: new Date(now + LOGIN_REQUEST_TTL_SECONDS * 1000),
    },
  });
  return { id: request.id, cookieValue: request.cookieValue };
}

/**
 * The bot, opened from a request's link by `userId`: makes a new code for it (replacing any
 * earlier one, with a fresh set of attempts). Null when the request is unknown, used or expired.
 */
export async function issueLoginCode(requestId: string, userId: string): Promise<string | null> {
  const now = new Date();
  const code = newLoginCode();
  const { count } = await db.loginRequest.updateMany({
    where: { id: requestId, usedAt: null, expiresAt: { gt: now } },
    data: {
      userId,
      codeHash: hashLoginCode(serverEnv().SESSION_SECRET, requestId, code),
      attempts: 0,
      expiresAt: new Date(now.getTime() + LOGIN_CODE_TTL_SECONDS * 1000),
    },
  });
  return count === 1 ? code : null;
}

export type LoginCodeResult =
  { ok: true; userId: string } | { ok: false; reason: 'EXPIRED' | 'WRONG' | 'TOO_MANY' };

/** Checks a code typed in the browser whose login cookie is `cookieValue`. */
export async function redeemLoginCode(
  cookieValue: string | undefined,
  code: string,
): Promise<LoginCodeResult> {
  const parsed = parseLoginCookie(cookieValue);
  if (!parsed) return { ok: false, reason: 'EXPIRED' };
  const now = new Date();
  const request = await db.loginRequest.findUnique({ where: { id: parsed.id } });
  if (
    !request ||
    !sameHex(sha256Hex(parsed.nonce), request.nonceHash) ||
    request.usedAt ||
    request.expiresAt <= now ||
    !request.codeHash ||
    !request.userId
  ) {
    return { ok: false, reason: 'EXPIRED' };
  }

  // Each guess takes one of the five attempts first, atomically, so parallel guesses can't share one.
  const taken = await db.loginRequest.updateMany({
    where: { id: request.id, usedAt: null, attempts: { lt: LOGIN_CODE_MAX_ATTEMPTS } },
    data: { attempts: { increment: 1 } },
  });
  if (taken.count === 0) return { ok: false, reason: 'TOO_MANY' };

  const expected = hashLoginCode(serverEnv().SESSION_SECRET, request.id, code);
  if (!sameHex(expected, request.codeHash)) {
    return {
      ok: false,
      reason: request.attempts + 1 >= LOGIN_CODE_MAX_ATTEMPTS ? 'TOO_MANY' : 'WRONG',
    };
  }

  const used = await db.loginRequest.updateMany({
    where: { id: request.id, usedAt: null, codeHash: request.codeHash, expiresAt: { gt: now } },
    data: { usedAt: now },
  });
  return used.count === 1 ? { ok: true, userId: request.userId } : { ok: false, reason: 'EXPIRED' };
}
