'use client';

import { useLocale, useTranslations } from 'next-intl';
import { localize, type LocalizedText } from '@/lib/shared/localized';
import type { TitleCode } from '@/lib/shared/titles';

/** A title's name in the page language: "Tezkor", or "Matematika jangchisi" for a subject. */
export function useTitleName() {
  const t = useTranslations('common.titles');
  const locale = useLocale();
  return (code: TitleCode, subject: LocalizedText | null) =>
    t(code, { subject: subject ? localize(subject, locale) : '' });
}

export function TitleText({
  code,
  subject,
  className,
}: {
  code: TitleCode;
  subject: LocalizedText | null;
  className?: string;
}) {
  const name = useTitleName();
  return <span className={className}>{name(code, subject)}</span>;
}
