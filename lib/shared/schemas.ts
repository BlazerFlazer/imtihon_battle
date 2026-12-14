import { z } from 'zod';
import {
  ANSWER_OPTION_COUNT,
  BATTLE_CODE_LENGTH,
  BATTLE_MAX_QUESTIONS,
  BATTLE_MIN_QUESTIONS,
  LOCALES,
  PRO_PLAN_IDS,
} from './constants';

export const localeSchema = z.enum(LOCALES);

export const proPlanIdSchema = z.enum(PRO_PLAN_IDS);

export const answerIndexSchema = z
  .number()
  .int()
  .min(0)
  .max(ANSWER_OPTION_COUNT - 1);

export const battleCodeSchema = z
  .string()
  .trim()
  .regex(new RegExp(`^\\d{${BATTLE_CODE_LENGTH}}$`), 'Battle code must be 6 digits');

export const battleQuestionCountSchema = z
  .number()
  .int()
  .min(BATTLE_MIN_QUESTIONS)
  .max(BATTLE_MAX_QUESTIONS);

export const cuidSchema = z.string().min(1).max(64);

export const paginationSchema = z.object({
  cursor: z.string().max(64).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});
export type Pagination = z.infer<typeof paginationSchema>;
