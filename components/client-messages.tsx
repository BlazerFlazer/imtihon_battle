import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import type { ReactNode } from 'react';
import { pickMessages, type Namespace } from '@/lib/i18n/messages';

/**
 * Hands the client components below it the namespaces they translate with. The root layout only
 * ships "common" and "errors"; a page adds its own here instead of sending the whole dictionary.
 */
export async function ClientMessages({
  namespaces,
  children,
}: {
  namespaces: readonly Namespace[];
  children: ReactNode;
}) {
  const messages = await getMessages();
  return (
    <NextIntlClientProvider messages={pickMessages(messages, ['common', 'errors', ...namespaces])}>
      {children}
    </NextIntlClientProvider>
  );
}
