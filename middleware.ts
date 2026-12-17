import createIntlMiddleware from 'next-intl/middleware';
import { NextResponse, type NextRequest } from 'next/server';
import { routing } from '@/i18n/routing';
import { SESSION_COOKIE } from '@/lib/auth/cookies';
import { ADMIN_PREFIX, matchesPrefix, PROTECTED_PREFIXES } from '@/lib/auth/routes';
import { verifySession } from '@/lib/auth/tokens';
import { DEFAULT_LOCALE, LOCALES, type Locale } from '@/lib/shared/constants';

const intl = createIntlMiddleware(routing);

/** "/ru/dashboard" → { locale: 'ru', path: '/dashboard' }; Uzbek has no prefix. */
function splitLocale(pathname: string): { locale: Locale; path: string } {
  const first = pathname.split('/')[1];
  const locale = LOCALES.find((l) => l === first && l !== DEFAULT_LOCALE);
  if (!locale) return { locale: DEFAULT_LOCALE, path: pathname };
  return { locale, path: pathname.slice(locale.length + 1) || '/' };
}

const prefixFor = (locale: Locale) => (locale === DEFAULT_LOCALE ? '' : `/${locale}`);

/**
 * Locale routing for every page, plus an early redirect for signed-out visitors and non-admins.
 * The auth part only reads the signed token; pages and API routes still load the user from the
 * database, which is what actually grants access.
 */
export async function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const { locale, path } = splitLocale(pathname);

  if (PROTECTED_PREFIXES.some((prefix) => matchesPrefix(path, prefix))) {
    const token = request.cookies.get(SESSION_COOKIE)?.value;
    const session = token ? await verifySession(token, 'web') : null;
    if (!session) {
      const login = new URL(`${prefixFor(locale)}/login`, request.url);
      login.searchParams.set('next', `${path}${search}`);
      return NextResponse.redirect(login);
    }
    if (matchesPrefix(path, ADMIN_PREFIX) && session.role !== 'ADMIN') {
      return NextResponse.redirect(new URL(prefixFor(locale) || '/', request.url));
    }
  }
  return intl(request);
}

export const config = {
  // Every page; not the API, Next internals, Vercel internals or files with an extension.
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};
