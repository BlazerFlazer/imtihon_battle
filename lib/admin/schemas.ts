import { z } from 'zod';

/** Custom messages are keys of `admin.validation`; zodMessage translates them. */
export const VALIDATION_KEYS = [
  'needText',
  'slugFormat',
  'pickTopic',
  'imageHttps',
  'fourOptions',
] as const;
export type ValidationKey = (typeof VALIDATION_KEYS)[number];
const isValidationKey = (value: string): value is ValidationKey =>
  (VALIDATION_KEYS as readonly string[]).includes(value);

const optionalText = z
  .string()
  .trim()
  .max(4000)
  .transform((value) => value || undefined)
  .optional();

/** At least one language is needed (IELTS questions are English only); empty ones are dropped. */
export const localizedInputSchema = z
  .object({ uz: optionalText, ru: optionalText, en: optionalText })
  .refine((value) => Boolean(value.uz || value.ru || value.en), 'needText' satisfies ValidationKey);

export const optionalLocalizedInputSchema = z
  .object({ uz: optionalText, ru: optionalText, en: optionalText })
  .transform((value) => (value.uz || value.ru || value.en ? value : null));

export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'slugFormat' satisfies ValidationKey)
  .max(60);

export const catalogNodeSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('exam'),
    id: z.string().optional(),
    slug: slugSchema,
    title: localizedInputSchema,
    order: z.coerce.number().int().min(0).max(999),
    isPublished: z.boolean(),
  }),
  z.object({
    kind: z.literal('subject'),
    id: z.string().optional(),
    parentId: z.string().min(1),
    slug: slugSchema,
    title: localizedInputSchema,
    icon: z.string().trim().max(40).default('book-open'),
    order: z.coerce.number().int().min(0).max(999),
    isPublished: z.boolean(),
  }),
  z.object({
    kind: z.literal('topic'),
    id: z.string().optional(),
    parentId: z.string().min(1),
    slug: slugSchema,
    title: localizedInputSchema,
    order: z.coerce.number().int().min(0).max(999),
    isPublished: z.boolean(),
    isPremium: z.boolean(),
  }),
]);
export type CatalogNodeInput = z.input<typeof catalogNodeSchema>;

export const DIFFICULTIES = ['EASY', 'MEDIUM', 'HARD'] as const;

export const questionInputSchema = z.object({
  topicId: z.string().min(1, 'pickTopic' satisfies ValidationKey),
  externalId: z
    .string()
    .trim()
    .max(80)
    .transform((value) => value || null)
    .nullable()
    .default(null),
  text: localizedInputSchema,
  imageUrl: z
    .string()
    .trim()
    .max(500)
    .refine(
      (value) => value === '' || /^https:\/\//.test(value),
      'imageHttps' satisfies ValidationKey,
    )
    .transform((value) => value || null)
    .nullable()
    .default(null),
  options: z.array(localizedInputSchema).length(4, 'fourOptions' satisfies ValidationKey),
  correctIndex: z.coerce.number().int().min(0).max(3),
  shortExplanation: localizedInputSchema,
  fullSolution: optionalLocalizedInputSchema.nullable().default(null),
  difficulty: z.enum(DIFFICULTIES),
  isPremium: z.boolean(),
  isPublished: z.boolean(),
});
export type QuestionInput = z.input<typeof questionInputSchema>;
export type QuestionData = z.output<typeof questionInputSchema>;

export function zodMessage(
  error: z.ZodError,
  translate: (key: ValidationKey | 'invalid') => string,
): string {
  const issue = error.issues[0];
  if (!issue) return translate('invalid');
  const where = issue.path.length > 0 ? `${issue.path.join('.')}: ` : '';
  return `${where}${isValidationKey(issue.message) ? translate(issue.message) : issue.message}`;
}
