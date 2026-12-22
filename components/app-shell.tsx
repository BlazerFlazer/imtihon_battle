import type { ReactNode } from 'react';
import { BottomNav, SidebarNav } from '@/components/app-nav';
import { BadgeCelebration } from '@/components/badge-celebration';
import { TabSlide } from '@/components/motion/tab-slide';
import { Moments } from '@/components/moments/moments';
import { PresencePing } from '@/components/presence-ping';
import { ThemeSync } from '@/components/theme-sync';
import { getCurrentUser } from '@/lib/auth/session';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { SoundSync } from '@/components/sound-sync';
import { cn } from '@/lib/utils';

/**
 * Signed-in layout: header, a ruled sidebar on desktop, a tab bar on mobile. Study screens are
 * white; battle screens pass `tone="dark"` and the whole page turns forest.
 */
export async function AppShell({
  children,
  className,
  tone = 'light',
}: {
  children: ReactNode;
  className?: string;
  tone?: 'light' | 'dark';
}) {
  // Cached per request: the page has usually loaded the user already.
  const user = await getCurrentUser();
  return (
    <div className={cn('flex min-h-dvh flex-col bg-background text-foreground', tone)}>
      <SiteHeader />
      <div className="mx-auto flex w-full max-w-7xl flex-1">
        <aside className="hidden w-56 shrink-0 border-r border-border lg:block">
          <div className="sticky top-16 px-4 py-8 sm:px-6">
            <SidebarNav />
          </div>
        </aside>
        <main
          id="main"
          tabIndex={-1}
          className={cn(
            'w-full min-w-0 flex-1 px-4 pt-8 pb-16 sm:px-6 sm:pt-12 lg:px-12 lg:pb-24',
            // Telegram has its own title bar above: the Mini App starts higher.
            'tma:pt-4 tma:pb-8',
            className,
          )}
        >
          <TabSlide>{children}</TabSlide>
        </main>
      </div>
      <div className="pb-[calc(5rem+env(safe-area-inset-bottom))] lg:pb-0">
        <SiteFooter />
      </div>
      <BottomNav />
      <BadgeCelebration />
      {user ? <Moments /> : null}
      {user ? (
        <>
          <PresencePing />
          <ThemeSync theme={user.theme} />
          <SoundSync enabled={user.soundEnabled} />
        </>
      ) : null}
    </div>
  );
}
