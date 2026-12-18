/** Website session cookie. `__Host-` pins it to our exact origin over HTTPS; plain name on http://localhost. */
export const SESSION_COOKIE =
  process.env.NODE_ENV === 'production' ? '__Host-ib_session' : 'ib_session';

/**
 * Marks a browser that signed in through the Telegram Mini App, so the server hides PRO sales
 * there (Telegram allows paid digital goods only for Stars). Lives and dies with the session.
 */
export const MINI_APP_COOKIE =
  process.env.NODE_ENV === 'production' ? '__Host-ib_mini_app' : 'ib_mini_app';

export function sessionCookieOptions(maxAgeSeconds: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    maxAge: maxAgeSeconds,
  };
}
