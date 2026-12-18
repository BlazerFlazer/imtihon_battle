'use client';

import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { useId, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { ApiRequestError } from '@/lib/client/api';
import { useApiFetch } from '@/lib/client/api-context';
import type { BattleCreated } from '@/lib/shared/battle';
import { BATTLE_DEFAULT_QUESTIONS } from '@/lib/shared/constants';
import { cn } from '@/lib/utils';

interface ExamOption {
  id: string;
  title: string;
  subjects: { id: string; title: string; topics: { id: string; title: string }[] }[];
}

const COUNTS = [5, 10, 15, 20] as const;

const selectClass =
  'h-12 w-full cursor-pointer rounded-xs border-2 border-input bg-background px-3 text-base font-semibold outline-none hover:border-border-strong focus-visible:border-border-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid';

export function CreateBattleForm({ exams }: { exams: ExamOption[] }) {
  const apiFetch = useApiFetch();
  const router = useRouter();
  const ids = { subject: useId(), topic: useId(), count: useId(), plays: useId() };
  const subjects = exams.flatMap((exam) =>
    exam.subjects.map((subject) => ({ ...subject, exam: exam.title })),
  );
  const [subjectId, setSubjectId] = useState(subjects[0]?.id ?? '');
  const [topicId, setTopicId] = useState('');
  const [count, setCount] = useState<number>(BATTLE_DEFAULT_QUESTIONS);
  const [hostPlays, setHostPlays] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const t = useTranslations('battle.create');
  const subject = subjects.find((item) => item.id === subjectId);

  return (
    <section className="border-t-2 border-border-strong pt-4" aria-labelledby="create-heading">
      <h2 id="create-heading" className="title text-3xl">
        {t('title')}
      </h2>
      <form
        className="mt-6 flex flex-col gap-6"
        onSubmit={async (event) => {
          event.preventDefault();
          setBusy(true);
          setError(null);
          try {
            const created = await apiFetch<BattleCreated>('/api/battle', {
              method: 'POST',
              body: JSON.stringify({
                subjectId,
                topicId: topicId || null,
                questionCount: count,
                hostPlays,
              }),
            });
            router.push(`/battle/${created.code}`);
          } catch (caught) {
            setError(caught instanceof ApiRequestError ? caught.message : t('failed'));
            setBusy(false);
          }
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <label htmlFor={ids.subject} className="text-sm font-semibold">
              {t('subject')}
            </label>
            <select
              id={ids.subject}
              className={selectClass}
              value={subjectId}
              onChange={(event) => {
                setSubjectId(event.target.value);
                setTopicId('');
              }}
            >
              {exams.map((exam) => (
                <optgroup key={exam.id} label={exam.title}>
                  {exam.subjects.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.title}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor={ids.topic} className="text-sm font-semibold">
              {t('topic')}
            </label>
            <select
              id={ids.topic}
              className={selectClass}
              value={topicId}
              onChange={(event) => setTopicId(event.target.value)}
            >
              <option value="">{t('allTopics')}</option>
              {subject?.topics.map((topic) => (
                <option key={topic.id} value={topic.id}>
                  {topic.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <fieldset>
          <legend className="text-sm font-semibold">{t('count')}</legend>
          <div className="mt-2 grid grid-cols-4 gap-2">
            {COUNTS.map((value) => (
              <label
                key={value}
                className={cn(
                  'grid h-12 cursor-pointer place-items-center rounded-xs border-2 data text-lg font-semibold transition-colors duration-100 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring has-focus-visible:outline-solid',
                  count === value
                    ? 'border-lime bg-lime text-forest'
                    : 'border-input hover:border-border-strong',
                )}
              >
                <input
                  type="radio"
                  name={ids.count}
                  value={value}
                  checked={count === value}
                  onChange={() => setCount(value)}
                  className="sr-only"
                />
                {value}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="flex items-center justify-between gap-4 border-y border-border py-4">
          <label htmlFor={ids.plays} className="min-w-0">
            <span className="block font-semibold">{t('hostPlays')}</span>
            <span className="block text-sm text-ink-soft">{t('hostPlaysHint')}</span>
          </label>
          <Switch id={ids.plays} checked={hostPlays} onCheckedChange={setHostPlays} />
        </div>

        {error ? (
          <p
            role="alert"
            className="rounded-xs border-2 border-error-ink px-4 py-3 text-sm font-semibold text-error-ink"
          >
            {error}
          </p>
        ) : null}

        <Button type="submit" size="lg" loading={busy} disabled={!subjectId} fullWidth>
          {t('submit')}
        </Button>
      </form>
    </section>
  );
}
