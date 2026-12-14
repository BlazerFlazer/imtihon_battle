/** Website session cookie. `__Host-` pins it to our exact origin over HTTPS; plain name on http://localhost. */
export const SESSION_COOKIE =
  process.env.NODE_ENV === 'production' ? '__Host-ib_session' : 'ib_session';

export function sessionCookieOptions(maxAgeSeconds: number) {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax' as const,
    path: '/',
    maxAge: maxAgeSeconds,
  };
}
