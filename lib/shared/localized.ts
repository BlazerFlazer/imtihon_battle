import { z } from 'zod';
import { DEFAULT_LOCALE, LOCALES, type Locale } from './constants';

/**
 * Localized text as stored in JSON columns. At least one language is present;
 * language-neutral content (numbers, formulas) is stored once under "uz".
 */
export type LocalizedText = Partial<Record<Locale, string>>;

export const localizedTextSchema = z
  .object({
    uz: z.string().trim().min(1).optional(),
    ru: z.string().trim().min(1).optional(),
    en: z.string().trim().min(1).optional(),
  })
  .strict()
  .refine((value) => LOCALES.some((locale) => value[locale]), {
    message: 'At least one language is required',
  });

export const questionOptionsSchema = z.array(localizedTextSchema).length(4);

/** Picks the requested language, then falls back uz → ru → en. */
export function localize(
  text: LocalizedText | null | undefined,
  locale: Locale = DEFAULT_LOCALE,
): string {
  if (!text) return '';
  return text[locale] ?? text[DEFAULT_LOCALE] ?? text.ru ?? text.en ?? '';
}

/** Narrows an untyped Prisma JSON value. Throws on malformed data so bad rows surface early. */
export function parseLocalized(value: unknown): LocalizedText {
  return localizedTextSchema.parse(value);
}
