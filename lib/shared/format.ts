import { APP_TIMEZONE, type Locale } from './constants';

const intlLocale: Record<Locale, string> = { uz: 'uz-Latn-UZ', ru: 'ru-RU', en: 'en-US' };

const currencyLabel: Record<Locale, string> = { uz: 'soʻm', ru: 'сум', en: 'UZS' };

/** 35000 → "35 000 soʻm" (narrow no-break space as the group separator). */
export function formatUzs(amount: number, locale: Locale = 'uz'): string {
  const digits = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 }).format(amount);
  return `${digits} ${currencyLabel[locale]}`;
}

export function formatNumber(value: number, locale: Locale = 'uz'): string {
  return new Intl.NumberFormat(intlLocale[locale]).format(value);
}

/** Calendar date (YYYY-MM-DD) in Tashkent — the key for daily usage and streaks. */
export function tashkentDateKey(date: Date = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: APP_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);
}

/** Masks a card number for display: 8600123412345678 → "8600 •••• •••• 5678". */
export function maskCardNumber(cardNumber: string): string {
  const digits = cardNumber.replace(/\D/g, '');
  if (digits.length < 8) return '•••• ••••';
  return `${digits.slice(0, 4)} •••• •••• ${digits.slice(-4)}`;
}

/** Next 00:00 in Asia/Tashkent (UTC+5 all year, no daylight saving). */
export function nextTashkentMidnight(now: Date = new Date()): Date {
  const today = new Date(`${tashkentDateKey(now)}T00:00:00+05:00`);
  return new Date(today.getTime() + 24 * 60 * 60 * 1000);
}
