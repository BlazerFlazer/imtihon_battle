'use client';

import { createContext, useContext, useEffect, useRef, type ReactNode } from 'react';
import type * as SdkModule from '@telegram-apps/sdk-react';

type MainButton = (typeof SdkModule)['mainButton'];

const MainButtonContext = createContext<MainButton | null>(null);

/** Given by the TelegramBridge once the SDK has mounted Telegram's own bottom button. */
export function MainButtonProvider({
  value,
  children,
}: {
  value: MainButton | null;
  children: ReactNode;
}) {
  return <MainButtonContext.Provider value={value}>{children}</MainButtonContext.Provider>;
}

type Options = {
  text: string;
  enabled: boolean;
  loading?: boolean;
  onClick: () => void;
};

// Brand colours: the accent stays lime whatever the Telegram theme is.
const COLORS = {
  enabled: { backgroundColor: '#cff367', textColor: '#0b1f15' },
  light: { backgroundColor: '#f1f4f2', textColor: '#4a5a51' },
  dark: { backgroundColor: '#0a4029', textColor: '#b9c8bf' },
} as const;

/**
 * Puts a screen's one main action on Telegram's native MainButton inside the Mini App. Returns
 * true while the native button is shown, so the screen hides its own copy; on the website it
 * returns false and nothing changes. Pass null to hide the native button.
 */
export function useTelegramMainButton(options: Options | null): boolean {
  const button = useContext(MainButtonContext);
  const onClick = useRef(options?.onClick);
  onClick.current = options?.onClick;

  useEffect(() => {
    if (!button || !button.onClick.isAvailable()) return;
    const off = button.onClick(() => onClick.current?.());
    return () => {
      off();
      if (button.setParams.isAvailable()) button.setParams({ isVisible: false });
    };
  }, [button]);

  const visible = options !== null;
  const text = options?.text ?? '';
  const enabled = options?.enabled ?? false;
  const loading = options?.loading ?? false;
  useEffect(() => {
    if (!button || !button.setParams.isAvailable()) return;
    if (!visible) {
      button.setParams({ isVisible: false });
      return;
    }
    const dark = document.documentElement.classList.contains('tg-dark');
    const colors = enabled ? COLORS.enabled : dark ? COLORS.dark : COLORS.light;
    button.setParams({
      text,
      isVisible: true,
      isEnabled: enabled && !loading,
      isLoaderVisible: loading,
      hasShineEffect: false,
      ...colors,
    });
  }, [button, visible, text, enabled, loading]);

  return Boolean(button && visible);
}
