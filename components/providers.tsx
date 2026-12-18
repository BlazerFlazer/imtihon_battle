'use client';

import { MotionConfig } from 'framer-motion';
import { ThemeProvider } from 'next-themes';
import type { ReactNode } from 'react';
import { TelegramBridge } from '@/components/telegram-bridge';
import { MiniAppProvider } from '@/lib/tma/mini-app';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';

export function Providers({ children, inMiniApp }: { children: ReactNode; inMiniApp: boolean }) {
  return (
    <MiniAppProvider initial={inMiniApp}>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
        {/* "user" makes every Framer Motion animation honour prefers-reduced-motion. */}
        <MotionConfig reducedMotion="user">
          <TooltipProvider delayDuration={300}>
            <TelegramBridge>
              {children}
              <Toaster />
            </TelegramBridge>
          </TooltipProvider>
        </MotionConfig>
      </ThemeProvider>
    </MiniAppProvider>
  );
}
