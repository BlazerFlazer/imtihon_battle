'use client';

import { Link, useRouter } from '@/i18n/navigation';
import { useTranslations } from 'next-intl';
import { DropdownMenu } from 'radix-ui';
import { useState } from 'react';
import { toast } from 'sonner';
import { CaretDown } from '@/components/icons';
import { Avatar } from '@/components/ui/avatar';
import { WebOnly } from '@/lib/tma/mini-app';
import { Badge } from '@/components/ui/badge';
import { apiFetch, ApiRequestError } from '@/lib/client/api';
import { AUTHOR_TELEGRAM_URL } from '@/lib/shared/constants';
import type { SessionUser } from '@/lib/shared/auth';
import { cn } from '@/lib/utils';

const itemClass = cn(
  'flex min-h-11 cursor-pointer items-center rounded-xs px-2 text-sm font-semibold outline-none select-none',
  'data-disabled:pointer-events-none data-disabled:opacity-40 data-highlighted:bg-surface-2',
);

export function AccountMenu({ user }: { user: SessionUser }) {
  const router = useRouter();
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
          'flex h-11 cursor-pointer items-center gap-2 rounded-button py-1 pr-2 pl-1 transition-colors duration-100',
          'hover:bg-[color-mix(in_oklab,currentColor_8%,transparent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid data-[state=open]:bg-[color-mix(in_oklab,currentColor_8%,transparent)]',
        )}
        aria-label={t('accountMenu', { name: fullName })}
      >
        <Avatar name={fullName} src={user.photoUrl} size="sm" pro={user.isPro} />
        <span className="hidden max-w-32 truncate text-sm font-semibold sm:block">
          {user.firstName}
        </span>
        <CaretDown className="size-4" />
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          className="menu-grow light z-50 w-64 origin-(--radix-dropdown-menu-content-transform-origin) rounded-sm border-2 border-border-strong bg-background p-1 text-foreground"
        >
          <div className="flex items-center gap-4 px-2 py-2">
            <Avatar name={fullName} src={user.photoUrl} size="md" pro={user.isPro} />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{fullName}</p>
              <p className="truncate text-xs text-ink-soft">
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
            <Link href={'/profile'}>{t('profile')}</Link>
          </DropdownMenu.Item>
          <DropdownMenu.Item asChild className={itemClass}>
            <Link href={'/friends'}>{t('friends')}</Link>
          </DropdownMenu.Item>
          <WebOnly>
            <DropdownMenu.Item asChild className={itemClass}>
              <Link href={'/pro'}>{t('pro')}</Link>
            </DropdownMenu.Item>
          </WebOnly>
          <DropdownMenu.Item asChild className={itemClass}>
            <a href={AUTHOR_TELEGRAM_URL} target="_blank" rel="noopener noreferrer">
              {t('feedback')}
            </a>
          </DropdownMenu.Item>
          <DropdownMenu.Separator className="my-1 h-px bg-border" />
          <DropdownMenu.Item
            className={cn(itemClass, 'text-error-ink')}
            disabled={signingOut}
            onSelect={(event) => {
              event.preventDefault();
              void signOut();
            }}
          >
            {signingOut ? t('loggingOut') : t('logout')}
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
