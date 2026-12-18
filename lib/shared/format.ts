import { APP_TIMEZONE, type Locale } from './constants';

/*
 * Numbers in Uzbek and Russian are grouped the same way ("5 485", "1 234,5"). Browsers that ship
 * without Uzbek locale data fall back to "5,485" while the server prints "5 485", which broke
 * hydration; ru-RU data is everywhere, so both locales format through it.
 */
export const numberLocale: Record<Locale, string> = { uz: 'ru-RU', ru: 'ru-RU', en: 'en-US' };

export const currencyLabel: Record<Locale, string> = { uz: 'soʻm', ru: 'сум', en: 'UZS' };

/** 35000 → "35 000 soʻm" (narrow no-break space as the group separator). */
export function formatUzs(amount: number, locale: Locale = 'uz'): string {
  const digits = new Intl.NumberFormat('ru-RU', { maximumFractionDigits: 0 }).format(amount);
  return `${digits} ${currencyLabel[locale]}`;
}

export function formatNumber(value: number, locale: Locale = 'uz'): string {
  return new Intl.NumberFormat(numberLocale[locale]).format(value);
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

const UZ_MONTHS = [
  'yanvar',
  'fevral',
  'mart',
  'aprel',
  'may',
  'iyun',
  'iyul',
  'avgust',
  'sentabr',
  'oktabr',
  'noyabr',
  'dekabr',
] as const;

/** "14-dekabr", with the year when it is not the current one (Asia/Tashkent). */
export function formatDayUz(value: string | Date, now: Date = new Date()): string {
  const key = tashkentDateKey(typeof value === 'string' ? new Date(value) : value);
  const [year, month, day] = key.split('-').map(Number) as [number, number, number];
  const label = `${day}-${UZ_MONTHS[month - 1] ?? ''}`;
  return year === Number(tashkentDateKey(now).slice(0, 4)) ? label : `${year}-yil ${label}`;
}

/** "15-dekabr, 14:05" in Tashkent time. */
export function formatDateTimeUz(value: string | Date, now: Date = new Date()): string {
  const date = typeof value === 'string' ? new Date(value) : value;
  const time = new Intl.DateTimeFormat('en-GB', {
    timeZone: APP_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(date);
  return `${formatDayUz(date, now)}, ${time}`;
}

const UZ_MONTHS_SHORT = [
  'Yan',
  'Fev',
  'Mar',
  'Apr',
  'May',
  'Iyn',
  'Iyl',
  'Avg',
  'Sen',
  'Okt',
  'Noy',
  'Dek',
] as const;

/** Short month name for chart axes: "Dek" (iyun/iyul stay distinct: "Iyn"/"Iyl"). */
export function shortMonthUz(month: number): string {
  return UZ_MONTHS_SHORT[month - 1] ?? '';
}

const intlLocale: Record<Exclude<Locale, 'uz'>, string> = { ru: 'ru-RU', en: 'en-US' };

/** A calendar day in the page language: "14-dekabr", "14 декабря", "December 14". */
export function formatDay(
  value: string | Date,
  locale: Locale = 'uz',
  now: Date = new Date(),
): string {
  if (locale === 'uz') return formatDayUz(value, now);
  const date = typeof value === 'string' ? new Date(value) : value;
  const sameYear = tashkentDateKey(date).slice(0, 4) === tashkentDateKey(now).slice(0, 4);
  const text = new Intl.DateTimeFormat(intlLocale[locale], {
    timeZone: APP_TIMEZONE,
    day: 'numeric',
    month: 'long',
    ...(sameYear ? {} : { year: 'numeric' }),
  }).format(date);
  // Russian adds "г." after the year, which doubles the full stop when a sentence ends on it.
  return locale === 'ru' ? text.replace(/\s*г\.$/, '') : text;
}

/** The day plus a 24-hour time, in Tashkent: "15-dekabr, 14:05". */
export function formatDateTime(
  value: string | Date,
  locale: Locale = 'uz',
  now: Date = new Date(),
): string {
  const date = typeof value === 'string' ? new Date(value) : value;
  const time = new Intl.DateTimeFormat('en-GB', {
    timeZone: APP_TIMEZONE,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(date);
  return `${formatDay(date, locale, now)}, ${time}`;
}

const MONTHS_SHORT: Record<Exclude<Locale, 'uz'>, readonly string[]> = {
  ru: ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};

/** Short month name for chart axes. */
export function shortMonth(month: number, locale: Locale = 'uz'): string {
  return locale === 'uz' ? shortMonthUz(month) : (MONTHS_SHORT[locale][month - 1] ?? '');
}
