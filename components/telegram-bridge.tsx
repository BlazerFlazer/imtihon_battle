'use client';

import { usePathname, useRouter } from '@/i18n/navigation';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { type Haptics, HapticsProvider, silentHaptics } from '@/lib/haptics/context';
import { TMA_FLAG_KEY } from '@/lib/tma/flag';
import { MainButtonProvider } from '@/lib/tma/main-button';
import { applyTelegramTheme } from '@/lib/tma/theme';
import type * as SdkModule from '@telegram-apps/sdk-react';

/** Tab roots: Telegram's back button would only close the app there, so it stays hidden. */
const TAB_ROOTS = ['/dashboard', '/practice', '/battle', '/leaderboard', '/profile'];

type Sdk = typeof SdkModule;

/**
 * Inside the Mini App the regular pages follow the user's Telegram theme (white or forest
 * background, brand accents either way), fill the screen, get the native BackButton, MainButton
 * and haptic feedback, and open t.me links through Telegram instead of a browser tab.
 */
export function TelegramBridge({ children }: { children: ReactNode }) {
  const [sdk, setSdk] = useState<Sdk | null>(null);
  const pathname = usePathname();
  const router = useRouter();
  const routerRef = useRef(router);
  routerRef.current = router;

  useEffect(() => {
    if (sessionStorage.getItem(TMA_FLAG_KEY) !== '1') return;
    let cancelled = false;
    let stopTheme: (() => void) | undefined;
    void import('@telegram-apps/sdk-react').then((module) => {
      if (cancelled) return;
      try {
        module.init();
        if (module.miniApp.mountSync.isAvailable()) module.miniApp.mountSync();
        if (module.themeParams.mountSync.isAvailable()) {
          module.themeParams.mountSync();
          module.themeParams.bindCssVars();
          // Follow Telegram's theme, also when the user switches it with the app open.
          const applyTheme = (dark: boolean) => {
            const paper = applyTelegramTheme(dark, module.themeParams.backgroundColor());
            if (module.miniApp.setHeaderColor.isAvailable()) module.miniApp.setHeaderColor(paper);
            if (module.miniApp.setBackgroundColor.isAvailable())
              module.miniApp.setBackgroundColor(paper);
            if (module.miniApp.setBottomBarColor.isAvailable())
              module.miniApp.setBottomBarColor(paper);
          };
          applyTheme(module.themeParams.isDark());
          // A theme switch with the app open changes both darkness and background colour.
          stopTheme = module.themeParams.state.sub(() => applyTheme(module.themeParams.isDark()));
        }
        if (module.backButton.mount.isAvailable()) module.backButton.mount();
        if (module.mainButton.mount.isAvailable()) module.mainButton.mount();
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
      stopTheme?.();
    };
  }, []);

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
      else routerRef.current.push('/dashboard');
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

  // Buttons tap lightly, answers buzz success or error; silent on the website.
  const haptics = useMemo<Haptics>(() => {
    if (!sdk) return silentHaptics;
    const feedback = sdk.hapticFeedback;
    return {
      impact: (style = 'light') => {
        if (feedback.impactOccurred.isAvailable()) feedback.impactOccurred(style);
      },
      notify: (type) => {
        if (feedback.notificationOccurred.isAvailable()) feedback.notificationOccurred(type);
      },
      selection: () => {
        if (feedback.selectionChanged.isAvailable()) feedback.selectionChanged();
      },
    };
  }, [sdk]);

  const mainButton = sdk?.mainButton.isMounted() ? sdk.mainButton : null;

  // Always rendered, so the page tree never remounts when the SDK arrives.
  return (
    <HapticsProvider value={haptics}>
      <MainButtonProvider value={mainButton}>{children}</MainButtonProvider>
    </HapticsProvider>
  );
}
