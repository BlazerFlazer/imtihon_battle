import type { Metadata } from 'next';
import { getPathname } from '@/i18n/navigation';
import { APP_NAME, LOCALES, type Locale } from '@/lib/shared/constants';

const OG_LOCALE: Record<Locale, string> = { uz: 'uz_UZ', ru: 'ru_RU', en: 'en_US' };

/**
 * Canonical address of a page in this language plus hreflang links to the other two
 * (x-default is the Uzbek one). Paths are relative; metadataBase in the root layout makes them
 * absolute.
 */
export function localizedAlternates(path: string, locale: Locale): Metadata['alternates'] {
  const languages: Record<string, string> = {};
  for (const l of LOCALES) languages[l] = getPathname({ href: path, locale: l });
  languages['x-default'] = getPathname({ href: path, locale: 'uz' });
  return { canonical: getPathname({ href: path, locale }), languages };
}

export function ogLocale(locale: Locale) {
  return {
    locale: OG_LOCALE[locale],
    alternateLocale: LOCALES.filter((l) => l !== locale).map((l) => OG_LOCALE[l]),
  };
}

/** Canonical + hreflang + Open Graph address and locales for a public page. */
export function localizedSeo(path: string, locale: Locale) {
  return {
    alternates: localizedAlternates(path, locale),
    openGraph: {
      url: getPathname({ href: path, locale }),
      siteName: APP_NAME,
      type: 'website' as const,
      ...ogLocale(locale),
    },
  };
}
