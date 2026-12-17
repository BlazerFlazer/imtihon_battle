import { defineRouting } from 'next-intl/routing';
import { DEFAULT_LOCALE, LOCALES } from '@/lib/shared/constants';

/**
 * Uzbek lives at the root (/dashboard), Russian and English under /ru and /en.
 * No Accept-Language or cookie redirects: the address alone decides the language, and the
 * switcher (plus the user's saved language for the bot and the Mini App) changes it.
 */
export const routing = defineRouting({
  locales: LOCALES,
  defaultLocale: DEFAULT_LOCALE,
  localePrefix: 'as-needed',
  localeDetection: false,
  localeCookie: false,
  alternateLinks: false,
});
