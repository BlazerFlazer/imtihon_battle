import 'server-only';
import type { Messages } from 'next-intl';
import en from '@/messages/en.json';
import ru from '@/messages/ru.json';
import uz from '@/messages/uz.json';
import { asClientLocale, type Locale } from '@/lib/shared/constants';

/** All three dictionaries, for code that runs outside a page: API errors, the bot, cron jobs. */
export const dictionaries: Record<Locale, Messages> = {
  uz,
  ru: ru as Messages,
  en: en as Messages,
};

export const asLocale = asClientLocale;
