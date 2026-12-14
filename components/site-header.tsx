import { LogIn } from 'lucide-react';
import Link from 'next/link';
import { Brand } from '@/components/brand';
import { ThemeToggle } from '@/components/theme-toggle';
import { Button } from '@/components/ui/button';
import { getCurrentUser } from '@/lib/auth/session';
import { toSessionUser } from '@/lib/auth/users';
import { AccountMenu } from './account-menu';

export async function SiteHeader({ showLogin = true }: { showLogin?: boolean }) {
  const user = await getCurrentUser();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          href="/"
          className="rounded-field outline-none focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-ring focus-visible:outline-solid"
        >
          <Brand />
        </Link>
        <div className="flex items-center gap-2">
          <ThemeToggle className="hidden sm:inline-flex" />
          {user ? (
            <AccountMenu user={toSessionUser(user)} />
          ) : showLogin ? (
            <Button asChild size="sm">
              <Link href="/login">
                <LogIn />
                Kirish
              </Link>
            </Button>
          ) : null}
        </div>
      </div>
    </header>
  );
}
