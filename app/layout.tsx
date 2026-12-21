import type { Metadata, Viewport } from 'next';
import { Fira_Sans_Extra_Condensed, Golos_Text, JetBrains_Mono } from 'next/font/google';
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
import { THEME_SCRIPT } from '@/lib/client/theme';
import { cn } from '@/lib/utils';
import './globals.css';

// `subsets` only picks what is preloaded: every subset stays in the CSS behind its unicode-range.
// Google's latin subset carries U+02BB (Uzbek oʻ / gʻ) where a font has it; Cyrillic loads only
// where it is used. All three have Cyrillic, including the Uzbek letters ў қ ғ ҳ.
// Headings and big numbers: narrow, heavy, set in capitals. Has ʻ of its own.
const display = Fira_Sans_Extra_Condensed({
  subsets: ['latin'],
  weight: ['800', '900'],
  variable: '--font-fira-xc',
  display: 'swap',
});
// Interface text.
const golos = Golos_Text({
  subsets: ['latin'],
  variable: '--font-golos',
  display: 'swap',
});
// Data only: timers, scores, room codes. Never the LCP, so not preloaded.
const mono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains',
  display: 'swap',
  preload: false,
});
// Golos lacks U+02BB; this sub-1 KB font draws it with Golos's own ‘ glyph
// (scripts/make-okina-fonts.py). With unicode-range U+02BB and no fallback face of its own, it
// goes first in the font stack and supplies only that one character.
const golosOkina = localFont({
  src: './fonts/golos-okina.woff2',
  variable: '--font-golos-okina',
  weight: '400 900',
  display: 'swap',
  adjustFontFallback: false,
  declarations: [{ prop: 'unicode-range', value: 'U+02BB' }],
});
const fontVariables = [display, golos, mono, golosOkina].map((font) => font.variable).join(' ');

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations('landing');
  return {
    metadataBase: new URL(siteUrl()),
    title: { default: APP_NAME, template: `%s | ${APP_NAME}` },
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
  themeColor: '#04321e',
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  // Marked on <html> by the server, so the compact Mini App layout is there from the first paint.
  const inMiniApp = await isMiniApp();
  // The locale comes from the address (set by the middleware); /ru and /en pages are Russian
  // and English, everything else Uzbek.
  const locale = await getLocale();
  const messages = await getMessages();
  const t = await getTranslations('common');
  return (
    <html lang={locale} className={cn(fontVariables, inMiniApp && 'tma')} suppressHydrationWarning>
      <head>
        {/* Before the first paint: the site follows the system (or the saved) theme. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-dvh">
        {/* First stop of the Tab key: jumps over the header to the page's <main id="main">. */}
        <a
          href="#main"
          className="sr-only z-50 rounded-xs bg-primary px-4 py-3 font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:outline-2 focus:outline-offset-2 focus:outline-ring focus:outline-solid"
        >
          {t('skipToContent')}
        </a>
        {/* Without JavaScript, scroll-reveal animations play straight away (see globals.css). */}
        <noscript>
          <style>{'[data-reveal] * { animation-play-state: running !important; }'}</style>
        </noscript>
        {/* Only what shared client components need; pages add their own namespaces. */}
        <NextIntlClientProvider messages={pickMessages(messages, ['common', 'errors'])}>
          <Providers inMiniApp={inMiniApp}>{children}</Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
