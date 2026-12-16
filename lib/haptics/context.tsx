'use client';

import { createContext, useContext, type ReactNode } from 'react';

export type ImpactStyle = 'light' | 'medium' | 'heavy' | 'rigid' | 'soft';
export type NotificationType = 'success' | 'error' | 'warning';

export interface Haptics {
  impact: (style?: ImpactStyle) => void;
  notify: (type: NotificationType) => void;
  selection: () => void;
}

/**
 * On the website there is no haptic engine, so feedback is silent.
 * Inside the Mini App the TelegramBridge provides a Telegram-backed implementation.
 */
export const silentHaptics: Haptics = {
  impact: () => undefined,
  notify: () => undefined,
  selection: () => undefined,
};

const HapticsContext = createContext<Haptics>(silentHaptics);

export function HapticsProvider({ value, children }: { value: Haptics; children: ReactNode }) {
  return <HapticsContext.Provider value={value}>{children}</HapticsContext.Provider>;
}

export function useHaptics(): Haptics {
  return useContext(HapticsContext);
}
