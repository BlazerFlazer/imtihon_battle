'use client';

import {
  BookOpen,
  Crown,
  House,
  Swords,
  Target,
  Trophy,
  UserRound,
  Users,
  type LucideIcon,
} from 'lucide-react';
import type { Route } from 'next';
import { useTranslations, type Messages } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';

type NavKey = keyof Messages['common']['nav'];
import { useInMiniApp } from '@/lib/tma/mini-app';
import { cn } from '@/lib/utils';

interface NavItem {
  href: Route;
  /** Keys in common.nav. */
  label: NavKey;
  /** Shorter label for the mobile tab bar. */
  short: NavKey;
  icon: LucideIcon;
  match: (path: string) => boolean;
  pro?: boolean;
  /** Left out of the five-slot mobile tab bar (still reachable from the pages). */
  desktopOnly?: boolean;
}

const items: NavItem[] = [
  {
    href: '/dashboard',
    label: 'home',
    short: 'homeShort',
    icon: House,
    match: (path) => path === '/dashboard',
  },
  {
    href: '/practice',
    label: 'practice',
    short: 'practiceShort',
    icon: BookOpen,
    match: (path) => path.startsWith('/practice') && !path.startsWith('/practice/mistakes'),
  },
  {
    href: '/battle',
    label: 'battle',
    short: 'battleShort',
    icon: Swords,
    match: (path) => path.startsWith('/battle'),
  },
  {
    href: '/leaderboard',
    label: 'leaderboard',
    short: 'leaderboardShort',
    icon: Trophy,
    match: (path) => path.startsWith('/leaderboard'),
  },
  {
    href: '/practice/mistakes',
    label: 'mistakes',
    short: 'mistakesShort',
    icon: Target,
    match: (path) => path.startsWith('/practice/mistakes'),
    desktopOnly: true,
  },
  {
    href: '/profile',
    label: 'profile',
    short: 'profileShort',
    icon: UserRound,
    match: (path) => path.startsWith('/profile'),
  },
  {
    href: '/friends',
    label: 'friends',
    short: 'friends',
    icon: Users,
    match: (path) => path.startsWith('/friends'),
    desktopOnly: true,
  },
  {
    href: '/pro',
    label: 'pro',
    short: 'proShort',
    icon: Crown,
    match: (path) => path === '/pro' || path.startsWith('/pro/'),
    pro: true,
    desktopOnly: true,
  },
];

const focusRing =
  'outline-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid';

/** Desktop: a vertical list in the sidebar. */
export function SidebarNav() {
  const pathname = usePathname();
  const t = useTranslations('common.nav');
  const inMiniApp = useInMiniApp();
  return (
    <nav aria-label={t('main')}>
      <ul className="flex flex-col gap-1">
        {items
          .filter((item) => !(inMiniApp && item.pro))
          .map((item) => {
            const active = item.match(pathname);
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    // The current page is a marker-yellow index tab stuck on the sheet.
                    'flex min-h-11 items-center gap-3 rounded-[4px] border-[1.5px] px-3 text-sm font-bold transition-[background-color,color,transform]',
                    active
                      ? 'translate-x-1 border-edge bg-marker text-[#1c2340] shadow-[2px_2px_0_var(--edge)]'
                      : 'border-transparent text-ink-soft hover:bg-paper-2 hover:text-foreground',
                    focusRing,
                  )}
                >
                  <Icon
                    className={cn('size-5 shrink-0', item.pro && !active && 'text-pro-to')}
                    strokeWidth={active ? 2.4 : 2}
                    aria-hidden="true"
                  />
                  {t(item.label)}
                </Link>
              </li>
            );
          })}
      </ul>
    </nav>
  );
}

/** Mobile: a fixed tab bar at the bottom, above the home indicator. */
export function BottomNav() {
  const pathname = usePathname();
  const t = useTranslations('common.nav');
  return (
    <nav
      aria-label={t('main')}
      className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-edge bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-5">
        {items
          .filter((item) => !item.desktopOnly)
          .map((item) => {
            const active = item.match(pathname);
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex h-16 flex-col items-center justify-center gap-1 text-xs font-bold transition-colors',
                    active ? 'text-foreground' : 'text-ink-soft hover:text-foreground',
                    focusRing,
                  )}
                >
                  <span
                    className={cn(
                      'grid h-7 w-12 place-items-center rounded-[5px] border-[1.5px] border-transparent transition-colors',
                      active &&
                        'border-edge bg-marker text-[#1c2340] shadow-[1.5px_1.5px_0_var(--edge)]',
                    )}
                  >
                    <Icon
                      className={cn('size-5', item.pro && !active && 'text-pro-to')}
                      aria-hidden="true"
                    />
                  </span>
                  {t(item.short)}
                </Link>
              </li>
            );
          })}
      </ul>
    </nav>
  );
}
