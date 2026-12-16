import { NextResponse, type NextRequest } from 'next/server';
import { SESSION_COOKIE } from '@/lib/auth/cookies';
import { ADMIN_PREFIX, matchesPrefix, PROTECTED_PREFIXES } from '@/lib/auth/routes';
import { verifySession } from '@/lib/auth/tokens';

/**
 * Early redirect for signed-out visitors and non-admins. It only reads the signed token; pages and
 * API routes still load the user from the database, which is what actually grants access.
 */
export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (!PROTECTED_PREFIXES.some((prefix) => matchesPrefix(pathname, prefix)))
    return NextResponse.next();

  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = token ? await verifySession(token, 'web') : null;

  if (!session) {
    const login = new URL('/login', request.url);
    login.searchParams.set('next', `${pathname}${search}`);
    return NextResponse.redirect(login);
  }
  if (matchesPrefix(pathname, ADMIN_PREFIX) && session.role !== 'ADMIN') {
    return NextResponse.redirect(new URL('/', request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/practice/:path*',
    '/profile/:path*',
    '/leaderboard/:path*',
    '/friends/:path*',
    '/pro/:path*',
    '/admin/:path*',
  ],
};
