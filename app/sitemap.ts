import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/i18n/site-url';
import { DEFAULT_LOCALE, LOCALES } from '@/lib/shared/constants';

/** Public, indexable pages: the landing in each language, linked to each other with hreflang. */
export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const url = (locale: string) => (locale === DEFAULT_LOCALE ? `${base}/` : `${base}/${locale}`);
  const languages = Object.fromEntries([
    ...LOCALES.map((locale) => [locale, url(locale)]),
    ['x-default', url(DEFAULT_LOCALE)],
  ]);
  return LOCALES.map((locale) => ({
    url: url(locale),
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: locale === DEFAULT_LOCALE ? 1 : 0.9,
    alternates: { languages },
  }));
}
