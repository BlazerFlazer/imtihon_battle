'use client';

import { useEffect } from 'react';
import { applyTheme, THEME_KEY, type ThemeChoice } from '@/lib/client/theme';

/** The account's saved theme wins on every device the user signs in on. */
export function ThemeSync({ theme }: { theme: ThemeChoice }) {
  useEffect(() => {
    let stored: string | null = null;
    try {
      stored = localStorage.getItem(THEME_KEY);
    } catch {
      // Ignore: applyTheme still sets the class.
    }
    if (stored !== theme) applyTheme(theme);
  }, [theme]);
  return null;
}
