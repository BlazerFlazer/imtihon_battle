'use client';

import { Trash } from '@/components/icons';
import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { MathText } from '@/components/math-text';
import { Button } from '@/components/ui/button';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { DIFFICULTIES } from '@/lib/admin/schemas';
import { deleteQuestion, saveQuestion } from '../actions';
import { LocalizedFields, SwitchField, toLocalizedValue } from '../../_components/form-bits';

export interface QuestionFormValue {
  topicId: string;
  externalId: string;
  text: unknown;
  imageUrl: string;
  options: unknown[];
  correctIndex: number;
  shortExplanation: unknown;
  fullSolution: unknown;
  difficulty: (typeof DIFFICULTIES)[number];
  isPremium: boolean;
  isPublished: boolean;
}

const LETTERS = ['A', 'B', 'C', 'D'];

export function QuestionForm({
  id,
  initial,
  defaultTopicId,
  topics,
}: {
  id: string | null;
  initial: QuestionFormValue | null;
  defaultTopicId: string;
  topics: { id: string; label: string }[];
}) {
  const router = useRouter();
  const t = useTranslations('admin');
  const [pending, startTransition] = useTransition();
  const [form, setForm] = useState(() => ({
    topicId: initial?.topicId ?? defaultTopicId,
    externalId: initial?.externalId ?? '',
    text: toLocalizedValue(initial?.text),
    imageUrl: initial?.imageUrl ?? '',
    options: [0, 1, 2, 3].map((index) => toLocalizedValue(initial?.options[index])),
    correctIndex: initial?.correctIndex ?? 0,
    shortExplanation: toLocalizedValue(initial?.shortExplanation),
    fullSolution: toLocalizedValue(initial?.fullSolution),
    difficulty: initial?.difficulty ?? 'MEDIUM',
    isPremium: initial?.isPremium ?? false,
    isPublished: initial?.isPublished ?? true,
  }));

  const save = () =>
    startTransition(async () => {
      const result = await saveQuestion(id, form);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message ?? t('saved'));
      if (!id && result.id) router.replace(`/admin/questions/${result.id}`);
      else router.refresh();
    });

  const remove = () => {
    if (!id || !window.confirm(t('questions.confirmDelete'))) return;
    startTransition(async () => {
      const result = await deleteQuestion(id);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success(t('questions.deleted'));
      router.replace('/admin/questions');
    });
  };

  return (
    <div className="mt-6 flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <label className="flex flex-col gap-2 text-sm font-semibold sm:col-span-2">
          {t('questions.topic')}
          <select
            value={form.topicId}
            onChange={(event) => setForm({ ...form, topicId: event.target.value })}
            className="min-h-12 rounded-xs border-2 border-input bg-background px-3 font-normal"
          >
            {topics.map((topic) => (
              <option key={topic.id} value={topic.id}>
                {topic.label}
              </option>
            ))}
          </select>
        </label>
        <Field label="externalId" hint={t('questions.externalIdHint')}>
          <Input
            value={form.externalId}
            onChange={(event) => setForm({ ...form, externalId: event.target.value })}
          />
        </Field>
      </div>

      <LocalizedFields
        label={t('questions.text')}
        value={form.text}
        multiline
        onChange={(text) => setForm({ ...form, text })}
      />
      {form.text.uz || form.text.en ? (
        <div className="rounded-xs border border-dashed border-border p-3">
          <p className="text-xs font-semibold text-ink-soft">{t('questions.preview')}</p>
          <p className="mt-1 text-lg font-semibold">
            <MathText text={form.text.uz || form.text.en || ''} />
          </p>
        </div>
      ) : null}

      <Field label={t('questions.image')} hint={t('questions.imageHint')}>
        <Input
          value={form.imageUrl}
          onChange={(event) => setForm({ ...form, imageUrl: event.target.value })}
        />
      </Field>
      {form.imageUrl.startsWith('https://') ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={form.imageUrl}
          alt={t('questions.imageAlt')}
          className="max-h-56 w-fit rounded-xs border border-border"
        />
      ) : null}

      {form.options.map((option, index) => (
        <div key={index} className="rounded-sm border border-border p-4">
          <label className="mb-3 flex min-h-11 items-center gap-2 font-semibold">
            <input
              type="radio"
              name="correct"
              className="size-5 accent-(--color-success)"
              checked={form.correctIndex === index}
              onChange={() => setForm({ ...form, correctIndex: index })}
            />
            {t('questions.option', { letter: LETTERS[index] ?? '' })}
            {form.correctIndex === index ? (
              <span className="rounded-xs bg-success px-2 py-0.5 text-sm text-success-foreground">
                {t('questions.correct')}
              </span>
            ) : null}
          </label>
          <LocalizedFields
            label={t('questions.optionText', { letter: LETTERS[index] ?? '' })}
            value={option}
            onChange={(value) =>
              setForm({
                ...form,
                options: form.options.map((item, i) => (i === index ? value : item)),
              })
            }
          />
        </div>
      ))}

      <LocalizedFields
        label={t('questions.short')}
        value={form.shortExplanation}
        multiline
        onChange={(shortExplanation) => setForm({ ...form, shortExplanation })}
      />
      <LocalizedFields
        label={t('questions.full')}
        value={form.fullSolution}
        multiline
        onChange={(fullSolution) => setForm({ ...form, fullSolution })}
      />

      <div className="flex flex-wrap items-center gap-x-8 gap-y-2">
        <label className="flex items-center gap-2 text-sm font-semibold">
          {t('questions.difficulty')}
          <select
            value={form.difficulty}
            onChange={(event) =>
              setForm({ ...form, difficulty: event.target.value as typeof form.difficulty })
            }
            className="min-h-11 rounded-xs border-2 border-input bg-background px-3 font-normal"
          >
            {DIFFICULTIES.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
        <SwitchField
          label={t('questions.proOnly')}
          checked={form.isPremium}
          onChange={(isPremium) => setForm({ ...form, isPremium })}
        />
        <SwitchField
          label={t('published')}
          checked={form.isPublished}
          onChange={(isPublished) => setForm({ ...form, isPublished })}
        />
      </div>

      <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-between">
        {id ? (
          <Button variant="ghost" leftIcon={<Trash />} onClick={remove} disabled={pending}>
            {t('delete')}
          </Button>
        ) : (
          <span />
        )}
        <Button size="lg" loading={pending} onClick={save}>
          {t('save')}
        </Button>
      </div>
    </div>
  );
}
