import { z } from 'zod';
import { ANSWER_OPTION_COUNT } from './constants';

/**
 * The one question a visitor can answer on the landing page without signing in. Only free,
 * published questions without a picture take part; the right answer is not part of this shape
 * and arrives only in the reply to an answer.
 */
export interface GuestQuestion {
  id: string;
  subject: string;
  exam: string;
  text: string;
  options: string[];
}

export interface GuestVerdict {
  /** null when the time ran out before a choice. */
  chosenIndex: number | null;
  correctIndex: number;
  isCorrect: boolean;
  explanation: string;
}

/** Seconds a visitor has for the landing question, the same as one battle round. */
export const GUEST_QUESTION_SECONDS = 15;

export const guestAnswerSchema = z.object({
  questionId: z.string().min(1).max(64),
  /** null = the timer ran out. */
  answer: z
    .number()
    .int()
    .min(0)
    .max(ANSWER_OPTION_COUNT - 1)
    .nullable(),
});

export type GuestAnswerRequest = z.infer<typeof guestAnswerSchema>;
