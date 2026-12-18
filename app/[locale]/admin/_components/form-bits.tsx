'use client';

import { useTranslations } from 'next-intl';
import { useId } from 'react';
import { Field } from '@/components/ui/field';
import { Input, Textarea } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

export interface LocalizedValue {
  uz?: string;
  ru?: string;
  en?: string;
}

export function toLocalizedValue(value: unknown): LocalizedValue {
  const source = (value ?? {}) as Record<string, unknown>;
  const pick = (key: string) => (typeof source[key] === 'string' ? (source[key] as string) : '');
  return { uz: pick('uz'), ru: pick('ru'), en: pick('en') };
}

/** Three inputs for one localized text; at least one must be filled. */
export function LocalizedFields({
  label,
  value,
  onChange,
  multiline = false,
}: {
  label: string;
  value: LocalizedValue;
  onChange: (value: LocalizedValue) => void;
  multiline?: boolean;
}) {
  const Control = multiline ? Textarea : Input;
  const t = useTranslations('admin');
  return (
    <fieldset className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <legend className="mb-2 text-sm font-semibold">{label}</legend>
      {(['uz', 'ru', 'en'] as const).map((lang) => (
        <Field
          key={lang}
          label={lang === 'uz' ? t('uzbek') : lang === 'ru' ? t('russian') : t('english')}
        >
          <Control
            value={value[lang] ?? ''}
            onChange={(event) => onChange({ ...value, [lang]: event.target.value })}
            rows={multiline ? 3 : undefined}
          />
        </Field>
      ))}
    </fieldset>
  );
}

export function SwitchField({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  const id = useId();
  return (
    <div className="flex min-h-11 items-center gap-3">
      <Switch id={id} checked={checked} onCheckedChange={onChange} />
      <Label htmlFor={id}>{label}</Label>
    </div>
  );
}
