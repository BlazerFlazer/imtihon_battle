import type { LocalizedText } from './localized';

/** Title codes, in display order. Names: messages common.titles.<code>. */
export const TITLE_CODES = [
  'STREAK_7',
  'STREAK_30',
  'STREAK_100',
  'SUBJECT_WARRIOR',
  'QUICK',
  'NIGHT_OWL',
] as const;
export type TitleCode = (typeof TITLE_CODES)[number];

export interface TitleView {
  code: TitleCode;
  /** For SUBJECT_WARRIOR: the subject it was earned in. */
  subjectId: string | null;
  subjectTitle: LocalizedText | null;
  /** How much of the activity it took (days, answers), for the description. */
  threshold: number;
  awardedAt: string;
  seen: boolean;
}

/** A title as shown under a name: the code and, for SUBJECT_WARRIOR, the subject. */
export interface TitleLabel {
  code: TitleCode;
  subject: LocalizedText | null;
}

/** The key a user picks as the title under their name: the code, plus the subject if any. */
export function titleKey(code: string, subjectId: string | null): string {
  return subjectId ? `${code}:${subjectId}` : code;
}

export function parseTitleKey(key: string): { code: string; subjectId: string } {
  const [code = '', subjectId = ''] = key.split(':');
  return { code, subjectId };
}
