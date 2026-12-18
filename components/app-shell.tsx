import type { ReactNode } from 'react';
import { BottomNav, SidebarNav } from '@/components/app-nav';
import { BadgeCelebration } from '@/components/badge-celebration';
import { SiteFooter } from '@/components/site-footer';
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
          // Each page develops out of a light blur, so a skeleton gives way softly.
          className={cn(
            'animate-unblur w-full min-w-0 flex-1 px-4 pt-8 pb-12 sm:px-6 sm:pt-10 lg:pb-16 lg:pl-4',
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
