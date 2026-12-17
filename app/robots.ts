import type { MetadataRoute } from 'next';
import { PROTECTED_PREFIXES } from '@/lib/auth/routes';
import { siteUrl } from '@/lib/i18n/site-url';
import { DEFAULT_LOCALE, LOCALES } from '@/lib/shared/constants';

// Signed-in sections, the Mini App entry and the UI showcase have nothing for search engines.
// Battle rooms and invites stay crawlable so link previews (Open Graph images) work; their pages
// carry noindex instead.
const PRIVATE = [...PROTECTED_PREFIXES, '/login', '/tma', '/ui'];

export default function robots(): MetadataRoute.Robots {
  const base = siteUrl();
  const disallow = [
    '/api/',
    ...LOCALES.flatMap((locale) => {
      const prefix = locale === DEFAULT_LOCALE ? '' : `/${locale}`;
      return PRIVATE.map((path) => `${prefix}${path}`);
    }),
  ];
  return {
    rules: [{ userAgent: '*', allow: '/', disallow }],
    sitemap: `${base}/sitemap.xml`,
    host: base,
  };
}
