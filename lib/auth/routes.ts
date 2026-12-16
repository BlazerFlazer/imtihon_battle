/** Website sections that need a signed-in user. API routes check auth themselves. */
export const PROTECTED_PREFIXES = [
  '/dashboard',
  '/practice',
  '/profile',
  '/leaderboard',
  '/friends',
  '/pro',
  '/admin',
] as const;
export const ADMIN_PREFIX = '/admin';

export function matchesPrefix(pathname: string, prefix: string): boolean {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}
