import type { Metadata, Viewport } from 'next';
import { Caveat, Manrope, Unbounded } from 'next/font/google';
import localFont from 'next/font/local';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale, getMessages, getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';
import { Providers } from '@/components/providers';
import { isMiniApp } from '@/lib/tma/surface';
import { pickMessages } from '@/lib/i18n/messages';
import { ogLocale } from '@/lib/i18n/seo';
import { siteUrl } from '@/lib/i18n/site-url';
import { APP_NAME } from '@/lib/shared/constants';
import './globals.css';

// `subsets` only picks what is preloaded: every subset stays in the CSS behind its unicode-range.
// Google's latin subset already has U+02BB (Uzbek oʻ / gʻ); Cyrillic loads only where it is used.
// Headings. Unbounded has U+02BB and Cyrillic.
const unbounded = Unbounded({
  subsets: ['latin'],
  variable: '--font-unbounded',
  display: 'swap',
});
// Body and UI.
const manrope = Manrope({
  subsets: ['latin'],
  variable: '--font-manrope',
  display: 'swap',
});
// Handwritten margin notes, used sparingly. The largest file of the three and never the LCP,
// so it is not preloaded: notes switch to it a moment after the first paint.
const caveat = Caveat({
  subsets: ['latin'],
  variable: '--font-caveat',
  display: 'swap',
  preload: false,
});
// Manrope and Caveat lack U+02BB; these sub-1 KB fonts draw it with each font's own ‘ glyph
// (scripts/make-okina-fonts.py). With unicode-range U+02BB and no fallback face of their own,
// they go first in the font stacks and supply only that one character.
const manropeOkina = localFont({
  src: './fonts/manrope-okina.woff2',
  variable: '--font-manrope-okina',
  weight: '200 800',
  display: 'swap',
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+02BB' }],
});
const caveatOkina = localFont({
  src: './fonts/caveat-okina.woff2',
  preload: false,
  variable: '--font-caveat-okina',
  weight: '400 700',
  display: 'swap',
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+02BB' }],
});
const fontVariables = [unbounded, manrope, caveat, manropeOkina, caveatOkina]
  .map((font) => font.variable)
  .join(' ');

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations('landing');
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: APP_NAME, template: `%s · ${APP_NAME}` },
    description: t('metaDescription'),
    applicationName: APP_NAME,
    openGraph: { siteName: APP_NAME, type: 'website', ...ogLocale(locale) },
    twitter: { card: 'summary_large_image' },
    appleWebApp: { capable: true, title: APP_NAME, statusBarStyle: 'default' },
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#f6f1e7' },
    { media: '(prefers-color-scheme: dark)', color: '#141a2e' },
  ],
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  // The locale comes from the address (set by the middleware); /ru and /en pages are Russian
  // and English, everything else Uzbek.
  const locale = await getLocale();
  const messages = await getMessages();
  return (
    <html lang={locale} className={fontVariables} suppressHydrationWarning>
      <body className="min-h-dvh">
        {/* Without JavaScript, scroll-reveal animations play straight away (see globals.css). */}
        <noscript>
          <style>{'[data-reveal] * { animation-play-state: running !important; }'}</style>
        </noscript>
        {/* Only what shared client components need; pages add their own namespaces. */}
        <NextIntlClientProvider messages={pickMessages(messages, ['common', 'errors'])}>
          <Providers inMiniApp={await isMiniApp()}>{children}</Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
