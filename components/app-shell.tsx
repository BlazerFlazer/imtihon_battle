import type { ReactNode } from 'react';
import { BottomNav, SidebarNav } from '@/components/app-nav';
import { BadgeCelebration } from '@/components/badge-celebration';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { cn } from '@/lib/utils';

/** Signed-in layout, a white screen: header, a ruled sidebar on desktop, a tab bar on mobile. */
export function AppShell({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <div className="mx-auto flex w-full max-w-7xl flex-1">
        <aside className="hidden w-56 shrink-0 border-r border-border lg:block">
          <div className="sticky top-16 px-4 py-8 sm:px-6">
            <SidebarNav />
          </div>
        </aside>
        <main
          className={cn(
            'w-full min-w-0 flex-1 px-4 pt-8 pb-16 sm:px-6 sm:pt-12 lg:px-12 lg:pb-24',
            className,
          )}
        >
          {children}
        </main>
      </div>
      <div className="pb-[calc(5rem+env(safe-area-inset-bottom))] lg:pb-0">
        <SiteFooter />
      </div>
      <BottomNav />
      <BadgeCelebration />
    </div>
  );
}
