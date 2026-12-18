'use client';

import type { ComponentType } from 'react';
import {
  BookOpen,
  Crown,
  House,
  Sword,
  Target,
  Trophy,
  User,
  Users,
  type IconProps,
} from '@/components/icons';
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
  icon: ComponentType<IconProps>;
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
    icon: Sword,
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
    icon: User,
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
  'outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid';

/** Desktop: a vertical list in the sidebar. */
export function SidebarNav() {
  const pathname = usePathname();
  const t = useTranslations('common.nav');
  const inMiniApp = useInMiniApp();
  return (
    <nav aria-label={t('main')}>
      <ul className="flex flex-col border-t border-border">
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
                    // The current page is set in reverse: dark row, white words.
                    '-mx-2 flex min-h-11 items-center gap-4 rounded-xs border-b border-border px-2 text-sm font-semibold transition-colors duration-100',
                    active
                      ? 'border-transparent bg-foreground text-background'
                      : 'text-ink-soft hover:bg-surface-2 hover:text-foreground',
                    focusRing,
                  )}
                >
                  <Icon className="size-5 shrink-0" />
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
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background pb-[env(safe-area-inset-bottom)] lg:hidden"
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
                    // The current tab carries a 3px bar on top, like the active tab on a rule.
                    'relative flex h-16 flex-col items-center justify-center gap-1 text-xs font-semibold transition-colors duration-100',
                    active ? 'text-foreground' : 'text-ink-soft hover:text-foreground',
                    focusRing,
                  )}
                >
                  {active ? (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-3 top-0 h-[3px] bg-foreground"
                    />
                  ) : null}
                  <Icon className="size-6" />
                  {t(item.short)}
                </Link>
              </li>
            );
          })}
      </ul>
    </nav>
  );
}
