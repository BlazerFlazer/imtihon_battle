import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/i18n/site-url';
import { DEFAULT_LOCALE, LOCALES } from '@/lib/shared/constants';

/** Public, indexable pages in each language, linked to each other with hreflang. */
const PAGES = [
  { path: '', changeFrequency: 'weekly', priority: 1 },
  { path: '/privacy', changeFrequency: 'yearly', priority: 0.3 },
  { path: '/terms', changeFrequency: 'yearly', priority: 0.3 },
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const url = (locale: string, path: string) =>
    locale === DEFAULT_LOCALE ? `${base}${path || '/'}` : `${base}/${locale}${path}`;
  return PAGES.flatMap((page) => {
    const languages = Object.fromEntries([
      ...LOCALES.map((locale) => [locale, url(locale, page.path)]),
      ['x-default', url(DEFAULT_LOCALE, page.path)],
    ]);
    return LOCALES.map((locale) => ({
      url: url(locale, page.path),
      lastModified: new Date(),
      changeFrequency: page.changeFrequency,
      priority: locale === DEFAULT_LOCALE ? page.priority : page.priority * 0.9,
      alternates: { languages },
    }));
  });
}
