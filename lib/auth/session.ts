import 'server-only';
import { cookies } from 'next/headers';
import { after, type NextRequest, type NextResponse } from 'next/server';
import { cache } from 'react';
import { db, type User } from '@/lib/db';
import { ApiError, forbidden, unauthorized } from '@/lib/api/errors';
import { MINI_APP_COOKIE, SESSION_COOKIE, sessionCookieOptions } from './cookies';
import {
  signSession,
  verifySession,
  WEB_SESSION_MAX_AGE_SECONDS,
  type SessionClaims,
} from './tokens';

const LAST_SEEN_THROTTLE_MS = 60_000;

/** Mini App requests carry `Authorization: Bearer <jwt>`; website requests carry the session cookie. */
export async function getRequestSession(request: NextRequest): Promise<SessionClaims | null> {
  const authorization = request.headers.get('authorization');
  if (authorization?.startsWith('Bearer ')) {
    return verifySession(authorization.slice('Bearer '.length).trim(), 'tma');
  }
  const cookie = request.cookies.get(SESSION_COOKIE)?.value;
  return cookie ? verifySession(cookie, 'web') : null;
}

async function loadActiveUser(claims: SessionClaims | null): Promise<User | null> {
  if (!claims) return null;
  const user = await db.user.findUnique({ where: { id: claims.userId } });
  if (!user) return null;
  if (user.isBanned) throw new ApiError(403, 'BANNED');

  const lastSeen = user.lastSeenAt?.getTime() ?? 0;
  if (Date.now() - lastSeen > LAST_SEEN_THROTTLE_MS) {
    // After the response is sent, so presence tracking never slows a request down.
    // updateMany: the request itself may have deleted the account.
    after(() => db.user.updateMany({ where: { id: user.id }, data: { lastSeenAt: new Date() } }));
  }
  return user;
}

/**
 * The signed-in user for API routes. The role always comes from the database, never from
 * the token, so demoting or banning someone takes effect on their next request.
 */
export async function requireUser(request: NextRequest): Promise<User> {
  const user = await loadActiveUser(await getRequestSession(request));
  if (!user) throw unauthorized();
  return user;
}

export async function requireAdmin(request: NextRequest): Promise<User> {
  const user = await requireUser(request);
  if (user.role !== 'ADMIN') throw forbidden();
  return user;
}

/**
 * Removes the Mini App's session cookies. A partitioned cookie is a different cookie from the
 * plain one of the same name, so clearing the plain one leaves the player signed in. Must come
 * last: `response.cookies.set` rewrites the header and keeps one cookie per name.
 */
function dropMiniAppCookies(response: NextResponse): void {
  if (process.env.NODE_ENV !== 'production') return;
  for (const name of [SESSION_COOKIE, MINI_APP_COOKIE]) {
    response.headers.append(
      'Set-Cookie',
      `${name}=; Path=/; Max-Age=0; Secure; HttpOnly; SameSite=None; Partitioned`,
    );
  }
}

/** Signed-in website user for Server Components (null when signed out or banned). Cached per request. */
export const getCurrentUser = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  try {
    return await loadActiveUser(await verifySession(token, 'web'));
  } catch (error) {
    if (error instanceof ApiError) return null;
    throw error;
  }
});

export async function setWebSession(
  response: NextResponse,
  user: Pick<User, 'id' | 'role'>,
): Promise<void> {
  const { token } = await signSession({ userId: user.id, role: user.role, kind: 'web' });
  response.cookies.set(SESSION_COOKIE, token, sessionCookieOptions(WEB_SESSION_MAX_AGE_SECONDS));
  // A website sign-in: this browser is no longer the Mini App.
  response.cookies.set(MINI_APP_COOKIE, '', sessionCookieOptions(0));
  dropMiniAppCookies(response);
}

/**
 * Website session for a verified Mini App launch, so the Mini App can show the same pages.
 * Telegram Web runs Mini Apps in an iframe: the cookie must be SameSite=None and partitioned
 * there (CSRF stays covered by the same-origin check on every mutating route).
 */
export async function setMiniAppWebSession(
  response: NextResponse,
  user: Pick<User, 'id' | 'role'>,
): Promise<void> {
  const { token } = await signSession({ userId: user.id, role: user.role, kind: 'web' });
  const secure = process.env.NODE_ENV === 'production';
  const options = {
    ...sessionCookieOptions(WEB_SESSION_MAX_AGE_SECONDS),
    ...(secure ? { sameSite: 'none' as const, partitioned: true } : {}),
  };
  response.cookies.set(SESSION_COOKIE, token, options);
  response.cookies.set(MINI_APP_COOKIE, '1', options);
}

export function clearWebSession(response: NextResponse): void {
  response.cookies.set(SESSION_COOKIE, '', sessionCookieOptions(0));
  response.cookies.set(MINI_APP_COOKIE, '', sessionCookieOptions(0));
  dropMiniAppCookies(response);
}
