import { grammar } from './questions/grammar';
import { math } from './questions/math';
import { physics } from './questions/physics';
import { vocabulary } from './questions/vocabulary';
import type { SeedExam } from './types';

export const exams: SeedExam[] = [
  {
    slug: 'dtm',
    title: { uz: 'DTM', ru: 'DTM', en: 'DTM' },
    description: {
      uz: 'Oliy taʼlim muassasalariga kirish test sinovlari',
      ru: 'Вступительные тесты в высшие учебные заведения',
      en: 'University entrance tests in Uzbekistan',
    },
    subjects: [math, physics],
  },
  {
    slug: 'ielts',
    title: { uz: 'IELTS', ru: 'IELTS', en: 'IELTS' },
    description: {
      uz: 'Ingliz tili boʻyicha xalqaro imtihon: grammatika va leksika',
      ru: 'Международный экзамен по английскому: грамматика и лексика',
      en: 'International English exam: grammar and vocabulary',
    },
    subjects: [grammar, vocabulary],
  },
];

/** IELTS question text and options are English; DTM content is Uzbek with Russian translations. */
export function neutralLocaleFor(examSlug: string): 'uz' | 'en' {
  return examSlug === 'ielts' ? 'en' : 'uz';
}
