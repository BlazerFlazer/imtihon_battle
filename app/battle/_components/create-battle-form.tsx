'use client';

import { Swords } from 'lucide-react';
import type { Route } from 'next';
import { useRouter } from 'next/navigation';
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
  'h-12 w-full cursor-pointer rounded-field border-2 border-border-strong bg-card px-3 text-base font-semibold outline-none focus-visible:border-ring focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid';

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
  const subject = subjects.find((item) => item.id === subjectId);

  return (
    <section
      className="rounded-card border-2 border-edge bg-card p-5 shadow-(--elev-sticker) sm:p-6"
      aria-labelledby="create-heading"
    >
      <h2 id="create-heading" className="text-lg">
        Battle yaratish
      </h2>
      <form
        className="mt-4 flex flex-col gap-5"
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
            router.push(`/battle/${created.code}` as Route);
          } catch (caught) {
            setError(
              caught instanceof ApiRequestError
                ? caught.message
                : 'Battle yaratilmadi. Qayta urinib koʻring.',
            );
            setBusy(false);
          }
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <label htmlFor={ids.subject} className="text-sm font-bold">
              Fan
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
            <label htmlFor={ids.topic} className="text-sm font-bold">
              Mavzu
            </label>
            <select
              id={ids.topic}
              className={selectClass}
              value={topicId}
              onChange={(event) => setTopicId(event.target.value)}
            >
              <option value="">Barcha mavzular</option>
              {subject?.topics.map((topic) => (
                <option key={topic.id} value={topic.id}>
                  {topic.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <fieldset>
          <legend className="text-sm font-bold">Savollar soni</legend>
          <div className="mt-2 grid grid-cols-4 gap-2">
            {COUNTS.map((value) => (
              <label
                key={value}
                className={cn(
                  'grid h-12 cursor-pointer place-items-center rounded-field border-2 font-display text-base tabular-nums transition-[background-color,border-color,translate] has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring has-focus-visible:outline-solid',
                  count === value
                    ? '-translate-y-0.5 border-edge bg-marker text-[#1c2340] shadow-[2px_2px_0_var(--edge)]'
                    : 'border-dashed border-border-strong/50 hover:border-solid hover:border-edge',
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

        <div className="flex items-center justify-between gap-4 border-y border-dashed border-border py-3">
          <label htmlFor={ids.plays} className="min-w-0">
            <span className="block font-bold">Men ham oʻynayman</span>
            <span className="block text-sm text-ink-soft">
              Oʻchirsangiz, faqat boshqarasiz — masalan, sinfda proyektor orqali.
            </span>
          </label>
          <Switch id={ids.plays} checked={hostPlays} onCheckedChange={setHostPlays} />
        </div>

        {error ? (
          <p
            role="alert"
            className="rounded-field border-l-4 border-check bg-error-soft px-4 py-3 text-sm font-bold text-error-ink"
          >
            {error}
          </p>
        ) : null}

        <Button
          type="submit"
          size="lg"
          leftIcon={<Swords />}
          loading={busy}
          disabled={!subjectId}
          fullWidth
        >
          Xona ochish
        </Button>
      </form>
    </section>
  );
}
