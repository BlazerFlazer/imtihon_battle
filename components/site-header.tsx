import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { Brand } from '@/components/brand';
import { LanguageSwitcher } from '@/components/language-switcher';
import { LogoEgg } from '@/components/logo-egg';
import { Button } from '@/components/ui/button';
import { getCurrentUser } from '@/lib/auth/session';
import { toSessionUser } from '@/lib/auth/users';
import { AccountMenu } from './account-menu';
import { HeaderMashal } from './header-mashal';
import { currentStreak, streakAtRisk } from '@/lib/shared/progression';

export async function SiteHeader({ showLogin = true }: { showLogin?: boolean }) {
  const user = await getCurrentUser();
  const t = await getTranslations('common');

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background text-foreground">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 tma:h-12">
        <Link
          href="/"
          className="relative rounded-xs outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring focus-visible:outline-solid"
        >
          <Brand />
          <LogoEgg />
        </Link>
        <div className="flex items-center gap-2">
          {user ? (
            <HeaderMashal
              streak={currentStreak(
                user.streak,
                user.lastActiveDate,
                undefined,
                user.lastFreezeWeek,
              )}
              atRisk={streakAtRisk(
                user.streak,
                user.lastActiveDate,
                undefined,
                user.lastFreezeWeek,
              )}
            />
          ) : null}
          <LanguageSwitcher signedIn={Boolean(user)} />
          {user ? (
            <AccountMenu user={toSessionUser(user)} />
          ) : showLogin ? (
            <Button asChild size="sm" variant="secondary">
              <Link href="/login">{t('login')}</Link>
            </Button>
          ) : null}
        </div>
      </div>
    </header>
  );
}
