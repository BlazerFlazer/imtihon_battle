import 'server-only';
import { getLocale } from 'next-intl/server';
import { redirect } from 'next/navigation';
import { getPathname } from '@/i18n/navigation';

/** redirect() that keeps the current language: "/login" becomes "/ru/login" on Russian pages. */
export async function redirectTo(href: string): Promise<never> {
  redirect(getPathname({ href, locale: await getLocale() }));
}
