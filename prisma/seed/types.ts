import type { LocalizedText } from '../../lib/shared/localized';

export type Bilingual = { uz: string; ru: string };

export interface SeedQuestion {
  /** Stable id; becomes Question.externalId so re-seeding updates in place. */
  key: string;
  text: LocalizedText;
  /** Plain strings are language-neutral (numbers, formulas, English words). */
  options: [Option, Option, Option, Option];
  correct: 0 | 1 | 2 | 3;
  short: Bilingual;
  full: Bilingual;
  difficulty: 'EASY' | 'MEDIUM' | 'HARD';
}

type Option = string | Bilingual;

export interface SeedTopic {
  slug: string;
  title: LocalizedText;
  description: LocalizedText;
  isPremium: boolean;
  questions: SeedQuestion[];
}

export interface SeedSubject {
  slug: string;
  title: LocalizedText;
  icon: string;
  topics: SeedTopic[];
}

export interface SeedExam {
  slug: string;
  title: LocalizedText;
  description: LocalizedText;
  subjects: SeedSubject[];
}

/** Neutral options are stored under the exam's content language. */
export function toLocalizedOption(option: Option, neutralLocale: 'uz' | 'en'): LocalizedText {
  return typeof option === 'string' ? { [neutralLocale]: option } : option;
}
