'use client';

import {
  ChevronDown,
  Crown,
  LogOut,
  MessageCircle,
  Moon,
  Sun,
  UserRound,
  Users,
} from 'lucide-react';
import { Link, useRouter } from '@/i18n/navigation';
import { useTranslations } from 'next-intl';
import { useTheme } from 'next-themes';
import { DropdownMenu } from 'radix-ui';
import { useState } from 'react';
import { toast } from 'sonner';
import { Avatar } from '@/components/ui/avatar';
import { WebOnly } from '@/lib/tma/mini-app';
import { Badge } from '@/components/ui/badge';
import { apiFetch, ApiRequestError } from '@/lib/client/api';
import { AUTHOR_TELEGRAM_URL } from '@/lib/shared/constants';
import type { SessionUser } from '@/lib/shared/auth';
import { inkThemeSwap } from '@/lib/client/ink-theme';
import { cn } from '@/lib/utils';

const itemClass = cn(
  'flex min-h-11 cursor-pointer items-center gap-3 rounded-field px-3 text-sm font-semibold outline-none select-none',
  'data-disabled:pointer-events-none data-disabled:opacity-50 data-highlighted:bg-muted [&_svg]:size-4 [&_svg]:text-muted-foreground',
);

export function AccountMenu({ user }: { user: SessionUser }) {
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();
  const [signingOut, setSigningOut] = useState(false);
  const t = useTranslations('common');
  const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ');

  async function signOut() {
    setSigningOut(true);
    try {
      await apiFetch('/api/auth/logout', { method: 'POST' });
      router.replace('/');
      router.refresh();
    } catch (error) {
      toast.error(error instanceof ApiRequestError ? error.message : t('logoutFailed'));
      setSigningOut(false);
    }
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger
        className={cn(
          'flex h-11 cursor-pointer items-center gap-2 rounded-button py-1 pr-2 pl-1 transition-colors duration-150',
          'hover:bg-muted focus-visible:outline-3 focus-visible:outline-ring focus-visible:outline-solid data-[state=open]:bg-muted',
        )}
        aria-label={t('accountMenu', { name: fullName })}
      >
        <Avatar name={fullName} src={user.photoUrl} size="sm" pro={user.isPro} />
        <span className="hidden max-w-32 truncate text-sm font-bold sm:block">
          {user.firstName}
        </span>
        <ChevronDown className="size-4 text-muted-foreground" aria-hidden="true" />
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          className="menu-grow z-50 w-64 origin-(--radix-dropdown-menu-content-transform-origin) rounded-card border border-border bg-card p-2 text-card-foreground shadow-(--elev-lg)"
        >
          <div className="flex items-center gap-3 px-3 py-2.5">
            <Avatar name={fullName} src={user.photoUrl} size="md" pro={user.isPro} />
            <div className="min-w-0">
              <p className="truncate text-sm font-extrabold">{fullName}</p>
              <p className="truncate text-xs text-muted-foreground">
                {user.username ? `@${user.username}` : t('level', { level: user.level })}
              </p>
            </div>
            {user.isPro ? (
              <Badge variant="pro" className="ml-auto">
                PRO
              </Badge>
            ) : null}
          </div>
          <DropdownMenu.Separator className="my-1 h-px bg-border" />
          <DropdownMenu.Item asChild className={itemClass}>
            <Link href={'/profile'}>
              <UserRound />
              {t('profile')}
            </Link>
          </DropdownMenu.Item>
          <DropdownMenu.Item asChild className={itemClass}>
            <Link href={'/friends'}>
              <Users />
              {t('friends')}
            </Link>
          </DropdownMenu.Item>
          <WebOnly>
            <DropdownMenu.Item asChild className={itemClass}>
              <Link href={'/pro'}>
                <Crown />
                {t('pro')}
              </Link>
            </DropdownMenu.Item>
          </WebOnly>
          <DropdownMenu.Item
            className={itemClass}
            onSelect={(event) => {
              const next = resolvedTheme === 'dark' ? 'light' : 'dark';
              const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
              // The ink spreads from the item that was picked.
              inkThemeSwap({ x: rect.left + 24, y: rect.top + rect.height / 2 }, next, () =>
                setTheme(next),
              );
            }}
          >
            {resolvedTheme === 'dark' ? <Sun /> : <Moon />}
            {resolvedTheme === 'dark' ? t('lightTheme') : t('darkTheme')}
          </DropdownMenu.Item>
          <DropdownMenu.Item asChild className={itemClass}>
            <a href={AUTHOR_TELEGRAM_URL} target="_blank" rel="noopener noreferrer">
              <MessageCircle />
              {t('feedback')}
            </a>
          </DropdownMenu.Item>
          <DropdownMenu.Separator className="my-1 h-px bg-border" />
          <DropdownMenu.Item
            className={cn(itemClass, 'text-error-ink [&_svg]:text-error-ink')}
            disabled={signingOut}
            onSelect={(event) => {
              event.preventDefault();
              void signOut();
            }}
          >
            <LogOut />
            {signingOut ? t('loggingOut') : t('logout')}
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
