import { createTranslator, type Messages } from 'next-intl';
import en from '@/messages/en.json';
import ru from '@/messages/ru.json';
import uz from '@/messages/uz.json';
import { asClientLocale, DEFAULT_LOCALE, type Locale } from '@/lib/shared/constants';

// Not marked server-only so the message builders stay testable with node:test; only server code
// imports the bot anyway.
const dictionaries: Record<Locale, Messages> = { uz, ru: ru as Messages, en: en as Messages };

/** Translator over all namespaces, for bot replies and cron messages in the user's language. */
export function botTranslator(locale: Locale = DEFAULT_LOCALE) {
  return createTranslator({ locale, messages: dictionaries[locale] });
}
export type BotTranslator = ReturnType<typeof botTranslator>;

/** Language of a Telegram user: the saved one when known, else a guess from Telegram's code. */
export function botLocale(saved: string | null | undefined, telegramCode?: string | null): Locale {
  if (saved) return asClientLocale(saved);
  if (telegramCode?.startsWith('ru')) return 'ru';
  if (telegramCode?.startsWith('en')) return 'en';
  return DEFAULT_LOCALE;
}

/** Site path in a language: Uzbek has no prefix, the others get /ru or /en. */
export function localePath(locale: Locale, path: string): string {
  return locale === DEFAULT_LOCALE ? path : `/${locale}${path}`;
}
