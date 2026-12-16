'use client';

import type { Route } from 'next';
import { usePathname, useRouter } from 'next/navigation';
import { useTheme } from 'next-themes';
import { useEffect, useRef, useState } from 'react';
import { TMA_FLAG_KEY } from '@/lib/tma/flag';
import type * as SdkModule from '@telegram-apps/sdk-react';

/** Tab roots: Telegram's back button would only close the app there, so it stays hidden. */
const TAB_ROOTS = ['/dashboard', '/practice', '/battle', '/leaderboard', '/profile'];

type Sdk = typeof SdkModule;

/**
 * Inside the Mini App the regular pages take Telegram's colours, fill the screen, get the native
 * BackButton, and open t.me links through Telegram instead of a browser tab.
 */
export function TelegramBridge() {
  const [sdk, setSdk] = useState<Sdk | null>(null);
  const pathname = usePathname();
  const router = useRouter();
  const { setTheme } = useTheme();
  const routerRef = useRef(router);
  routerRef.current = router;

  useEffect(() => {
    if (sessionStorage.getItem(TMA_FLAG_KEY) !== '1') return;
    let cancelled = false;
    void import('@telegram-apps/sdk-react').then((module) => {
      if (cancelled) return;
      try {
        module.init();
        if (module.miniApp.mountSync.isAvailable()) module.miniApp.mountSync();
        if (module.themeParams.mountSync.isAvailable()) {
          module.themeParams.mountSync();
          module.themeParams.bindCssVars();
          setTheme(module.themeParams.isDark() ? 'dark' : 'light');
        }
        if (module.backButton.mount.isAvailable()) module.backButton.mount();
        if (module.viewport.mount.isAvailable()) {
          void module.viewport.mount().then(() => {
            if (module.viewport.expand.isAvailable()) module.viewport.expand();
          });
        }
        if (module.miniApp.ready.isAvailable()) module.miniApp.ready();
        document.documentElement.classList.add('tma');
        setSdk(module);
      } catch (error) {
        console.warn('[tma] bridge failed', error);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [setTheme]);

  // Native back button on inner pages.
  useEffect(() => {
    if (!sdk || !sdk.backButton.show.isAvailable()) return;
    if (TAB_ROOTS.includes(pathname)) {
      sdk.backButton.hide();
      return;
    }
    sdk.backButton.show();
    return sdk.backButton.onClick(() => {
      if (window.history.length > 1) routerRef.current.back();
      else routerRef.current.push('/dashboard' as Route);
    });
  }, [sdk, pathname]);

  // t.me links (feedback, sharing) must go through Telegram inside the Mini App.
  useEffect(() => {
    if (!sdk) return;
    const onClick = (event: MouseEvent) => {
      const anchor = (event.target as Element | null)?.closest?.('a[href^="https://t.me/"]');
      if (!(anchor instanceof HTMLAnchorElement) || !sdk.openTelegramLink.isAvailable()) return;
      event.preventDefault();
      sdk.openTelegramLink(anchor.href);
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [sdk]);

  return null;
}
