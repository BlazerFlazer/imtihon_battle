import type { ReactNode } from 'react';
import { BottomNav, SidebarNav } from '@/components/app-nav';
import { BadgeCelebration } from '@/components/badge-celebration';
import { SiteHeader } from '@/components/site-header';
import { cn } from '@/lib/utils';

/** Signed-in layout: header, sidebar on desktop, tab bar on mobile. */
export function AppShell({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <div className="mx-auto flex w-full max-w-6xl flex-1">
        <aside className="hidden w-60 shrink-0 lg:block">
          <div className="sticky top-16 px-4 py-8">
            <SidebarNav />
          </div>
        </aside>
        <main
          className={cn(
            'w-full min-w-0 flex-1 px-4 pt-8 pb-28 sm:px-6 sm:pt-10 lg:pb-16 lg:pl-4',
            className,
          )}
        >
          {children}
        </main>
      </div>
      <BottomNav />
      <BadgeCelebration />
    </div>
  );
}
