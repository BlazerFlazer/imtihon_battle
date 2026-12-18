'use client';

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { TMA_FLAG_KEY } from './flag';

type MiniAppValue = { inMiniApp: boolean; markMiniApp: () => void };

const MiniAppContext = createContext<MiniAppValue>({ inMiniApp: false, markMiniApp: () => {} });

/**
 * Whether the page runs inside the Telegram Mini App. The server knows it from the marker cookie;
 * the Mini App's first screen marks it too, as it signs in after that cookie was read.
 */
export function MiniAppProvider({ initial, children }: { initial: boolean; children: ReactNode }) {
  const [inMiniApp, setInMiniApp] = useState(initial);
  useEffect(() => {
    if (sessionStorage.getItem(TMA_FLAG_KEY) === '1') setInMiniApp(true);
  }, []);
  const value = useMemo(() => ({ inMiniApp, markMiniApp: () => setInMiniApp(true) }), [inMiniApp]);
  return <MiniAppContext.Provider value={value}>{children}</MiniAppContext.Provider>;
}

export function useInMiniApp(): boolean {
  return useContext(MiniAppContext).inMiniApp;
}

export function useMarkMiniApp(): () => void {
  return useContext(MiniAppContext).markMiniApp;
}

/**
 * Renders PRO sales (prices, perks, buttons that lead to the purchase) on the website only:
 * Telegram allows paid digital goods in Mini Apps for Stars alone, so inside Telegram they vanish.
 */
export function WebOnly({
  children,
  fallback = null,
}: {
  children: ReactNode;
  fallback?: ReactNode;
}) {
  return useInMiniApp() ? fallback : children;
}
