'use client';

import { Save, Trash2 } from 'lucide-react';
import type { Route } from 'next';
import { useRouter } from 'next/navigation';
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
      toast.success(result.message ?? 'Saqlandi');
      if (!id && result.id) router.replace(`/admin/questions/${result.id}` as Route);
      else router.refresh();
    });

  const remove = () => {
    if (!id || !window.confirm('Savol butunlay oʻchirilsinmi? Javoblar tarixi ham oʻchadi.'))
      return;
    startTransition(async () => {
      const result = await deleteQuestion(id);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      toast.success('Savol oʻchirildi');
      router.replace('/admin/questions' as Route);
    });
  };

  return (
    <div className="mt-6 flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <label className="flex flex-col gap-2 text-sm font-bold sm:col-span-2">
          Mavzu
          <select
            value={form.topicId}
            onChange={(event) => setForm({ ...form, topicId: event.target.value })}
            className="min-h-12 rounded-field border border-input bg-card px-3 font-normal"
          >
            {topics.map((topic) => (
              <option key={topic.id} value={topic.id}>
                {topic.label}
              </option>
            ))}
          </select>
        </label>
        <Field label="externalId" hint="Import uchun barqaror kalit">
          <Input
            value={form.externalId}
            onChange={(event) => setForm({ ...form, externalId: event.target.value })}
          />
        </Field>
      </div>

      <LocalizedFields
        label="Savol matni (formulalar: $x^2$ yoki $$\frac{a}{b}$$)"
        value={form.text}
        multiline
        onChange={(text) => setForm({ ...form, text })}
      />
      {form.text.uz || form.text.en ? (
        <div className="rounded-field border border-dashed border-border p-3">
          <p className="text-xs font-bold text-muted-foreground">Koʻrinishi</p>
          <p className="mt-1 text-lg font-semibold">
            <MathText text={form.text.uz || form.text.en || ''} />
          </p>
        </div>
      ) : null}

      <Field label="Rasm havolasi (ixtiyoriy)" hint="https:// bilan boshlanadigan rasm manzili">
        <Input
          value={form.imageUrl}
          onChange={(event) => setForm({ ...form, imageUrl: event.target.value })}
        />
      </Field>
      {form.imageUrl.startsWith('https://') ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={form.imageUrl}
          alt="Savol rasmi"
          className="max-h-56 w-fit rounded-field border border-border"
        />
      ) : null}

      {form.options.map((option, index) => (
        <div key={index} className="rounded-card border border-border p-4">
          <label className="mb-3 flex min-h-11 items-center gap-2 font-bold">
            <input
              type="radio"
              name="correct"
              className="size-5 accent-(--color-success)"
              checked={form.correctIndex === index}
              onChange={() => setForm({ ...form, correctIndex: index })}
            />
            {LETTERS[index]} variant {form.correctIndex === index ? '— toʻgʻri javob' : ''}
          </label>
          <LocalizedFields
            label={`${LETTERS[index]} matni`}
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
        label="Qisqa izoh (hamma uchun)"
        value={form.shortExplanation}
        multiline
        onChange={(shortExplanation) => setForm({ ...form, shortExplanation })}
      />
      <LocalizedFields
        label="Toʻliq yechim (faqat PRO, ixtiyoriy)"
        value={form.fullSolution}
        multiline
        onChange={(fullSolution) => setForm({ ...form, fullSolution })}
      />

      <div className="flex flex-wrap items-center gap-x-8 gap-y-2">
        <label className="flex items-center gap-2 text-sm font-bold">
          Qiyinlik
          <select
            value={form.difficulty}
            onChange={(event) =>
              setForm({ ...form, difficulty: event.target.value as typeof form.difficulty })
            }
            className="min-h-11 rounded-field border border-input bg-card px-3 font-normal"
          >
            {DIFFICULTIES.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
        <SwitchField
          label="Faqat PRO"
          checked={form.isPremium}
          onChange={(isPremium) => setForm({ ...form, isPremium })}
        />
        <SwitchField
          label="Chop etilgan"
          checked={form.isPublished}
          onChange={(isPublished) => setForm({ ...form, isPublished })}
        />
      </div>

      <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-between">
        {id ? (
          <Button variant="ghost" leftIcon={<Trash2 />} onClick={remove} disabled={pending}>
            Oʻchirish
          </Button>
        ) : (
          <span />
        )}
        <Button size="lg" leftIcon={<Save />} loading={pending} onClick={save}>
          Saqlash
        </Button>
      </div>
    </div>
  );
}
