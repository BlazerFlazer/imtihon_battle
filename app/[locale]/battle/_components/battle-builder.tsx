'use client';

import { useTranslations } from 'next-intl';
import { useId, useState } from 'react';
import { useRouter } from '@/i18n/navigation';
import { AnimatedNumber } from '@/components/ui/animated-number';
import { Button } from '@/components/ui/button';
import { PickerWheel } from '@/components/ui/picker-wheel';
import { Switch } from '@/components/ui/switch';
import { ApiRequestError } from '@/lib/client/api';
import { useApiFetch } from '@/lib/client/api-context';
import type { BattleCreated } from '@/lib/shared/battle';
import {
  BATTLE_DEFAULT_QUESTIONS,
  BATTLE_MAX_QUESTIONS,
  BATTLE_MAX_SECONDS_PER_QUESTION,
  BATTLE_MIN_QUESTIONS,
  BATTLE_MIN_SECONDS_PER_QUESTION,
  BATTLE_QUESTION_LEAD_MS,
  BATTLE_QUESTION_TIME_MS,
  BATTLE_REVEAL_MS,
  BATTLE_START_LEAD_MS,
  BATTLE_TITLE_MAX_LENGTH,
} from '@/lib/shared/constants';
import { cn } from '@/lib/utils';

interface ExamOption {
  id: string;
  title: string;
  subjects: {
    id: string;
    title: string;
    /** `available`: questions a battle can draw from the topic. */
    topics: { id: string; title: string; available: number }[];
  }[];
}

const SECONDS = Array.from(
  { length: (BATTLE_MAX_SECONDS_PER_QUESTION - BATTLE_MIN_SECONDS_PER_QUESTION) / 5 + 1 },
  (_, index) => BATTLE_MIN_SECONDS_PER_QUESTION + index * 5,
);

const selectClass =
  'h-12 w-full cursor-pointer rounded-xs border-2 border-input bg-background px-3 text-base font-semibold outline-none hover:border-border-strong focus-visible:border-border-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid';

/** The longest a game can take: every question runs to the end, then its answer screen. */
function maxMinutes(questions: number, seconds: number) {
  const perQuestion = seconds * 1000 + BATTLE_QUESTION_LEAD_MS + BATTLE_REVEAL_MS;
  const total = questions * perQuestion + (BATTLE_START_LEAD_MS - BATTLE_QUESTION_LEAD_MS);
  return Math.max(1, Math.ceil(total / 60_000));
}

/**
 * "Oʻz battling": the player puts the room together (subject, topic, how many questions, how
 * long each, the room's name) and sees the room it will open as they go.
 */
export function BattleBuilder({ exams }: { exams: ExamOption[] }) {
  const apiFetch = useApiFetch();
  const router = useRouter();
  const t = useTranslations('battle.create');
  const ids = { subject: useId(), topic: useId(), name: useId(), plays: useId() };
  const subjects = exams.flatMap((exam) => exam.subjects);
  const [subjectId, setSubjectId] = useState(subjects[0]?.id ?? '');
  const [topicId, setTopicId] = useState('');
  const [count, setCount] = useState<number>(BATTLE_DEFAULT_QUESTIONS);
  const [seconds, setSeconds] = useState(BATTLE_QUESTION_TIME_MS / 1000);
  const [name, setName] = useState('');
  const [hostPlays, setHostPlays] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const subject = subjects.find((item) => item.id === subjectId);
  const topic = subject?.topics.find((item) => item.id === topicId);
  const available = topic
    ? topic.available
    : (subject?.topics.reduce((sum, item) => sum + item.available, 0) ?? 0);
  const maxCount = Math.min(BATTLE_MAX_QUESTIONS, available);
  const enough = available >= BATTLE_MIN_QUESTIONS;
  const counts = enough
    ? Array.from(
        { length: maxCount - BATTLE_MIN_QUESTIONS + 1 },
        (_, index) => BATTLE_MIN_QUESTIONS + index,
      )
    : [BATTLE_MIN_QUESTIONS];
  // Fewer questions in the topic than picked: the wheel shows what there is.
  const questions = enough ? Math.min(count, maxCount) : BATTLE_MIN_QUESTIONS;
  const roomName = name.trim() || t('defaultName', { subject: subject?.title ?? '' });

  const submit = async () => {
    setBusy(true);
    setError(null);
    try {
      const created = await apiFetch<BattleCreated>('/api/battle', {
        method: 'POST',
        body: JSON.stringify({
          subjectId,
          topicId: topicId || null,
          questionCount: questions,
          questionSeconds: seconds,
          title: name.trim() || null,
          hostPlays,
        }),
      });
      router.push(`/battle/${created.code}`);
    } catch (caught) {
      setError(caught instanceof ApiRequestError ? caught.message : t('failed'));
      setBusy(false);
    }
  };

  return (
    <section className="border-t-2 border-border-strong pt-4" aria-labelledby="create-heading">
      <h2 id="create-heading" className="title text-3xl">
        {t('title')}
      </h2>
      <p className="mt-1 text-ink-soft">{t('builderNote')}</p>

      <form
        className="mt-6 flex flex-col gap-6"
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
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
              {subject?.topics.map((item) => (
                <option
                  key={item.id}
                  value={item.id}
                  disabled={item.available < BATTLE_MIN_QUESTIONS}
                >
                  {item.title}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="flex flex-col gap-2">
            <span className="text-sm font-semibold">{t('count')}</span>
            <PickerWheel
              key={`${subjectId}:${topicId}`}
              values={counts}
              value={questions}
              onChange={setCount}
              label={t('count')}
            />
          </div>
          <div className="flex flex-col gap-2">
            <span className="text-sm font-semibold">{t('seconds')}</span>
            <PickerWheel
              values={SECONDS}
              value={seconds}
              onChange={setSeconds}
              label={t('seconds')}
              format={(value) => t('secondsValue', { seconds: value })}
            />
          </div>
        </div>
        {enough && available < BATTLE_MAX_QUESTIONS ? (
          <p className="-mt-3 text-sm text-ink-soft">{t('limited', { count: available })}</p>
        ) : null}

        <div className="flex flex-col gap-2">
          <label htmlFor={ids.name} className="flex justify-between text-sm font-semibold">
            <span>{t('name')}</span>
            <span className="data font-normal text-ink-soft" aria-hidden="true">
              {name.length}/{BATTLE_TITLE_MAX_LENGTH}
            </span>
          </label>
          <input
            id={ids.name}
            value={name}
            maxLength={BATTLE_TITLE_MAX_LENGTH}
            onChange={(event) => setName(event.target.value)}
            placeholder={t('namePlaceholder')}
            aria-describedby={`${ids.name}-hint`}
            className={cn(selectClass, 'cursor-text font-normal')}
          />
          <p id={`${ids.name}-hint`} className="text-sm text-ink-soft">
            {t('nameHint')}
          </p>
        </div>

        {/* The room as friends will see it, redrawn on every change. */}
        <figure aria-label={t('preview')} className="rounded-sm border-2 border-lime p-5">
          <figcaption className="text-sm text-ink-soft">{t('preview')}</figcaption>
          <p className="mt-3 title text-3xl text-balance break-words">{roomName}</p>
          <p className="mt-1 text-ink-soft">
            {subject?.title}, {topic ? topic.title : t('allTopics').toLowerCase()}
          </p>
          <dl className="mt-4 grid grid-cols-2 border-y border-border">
            <div className="py-3 pr-3">
              <dt className="text-xs text-ink-soft">{t('count')}</dt>
              <dd className="data text-3xl font-semibold">
                <AnimatedNumber value={questions} fromZero={false} />
              </dd>
            </div>
            <div className="border-l border-border py-3 pl-3">
              <dt className="text-xs text-ink-soft">{t('seconds')}</dt>
              <dd className="data text-3xl font-semibold">
                <AnimatedNumber value={seconds} fromZero={false} />
              </dd>
            </div>
          </dl>
          <p className="mt-3 text-sm text-ink-soft">
            {t('duration', { minutes: maxMinutes(questions, seconds) })}
          </p>
        </figure>

        <div className="flex items-center justify-between gap-4 border-y border-border py-4">
          <label htmlFor={ids.plays} className="min-w-0">
            <span className="block font-semibold">{t('hostPlays')}</span>
            <span className="block text-sm text-ink-soft">{t('hostPlaysHint')}</span>
          </label>
          <Switch id={ids.plays} checked={hostPlays} onCheckedChange={setHostPlays} />
        </div>

        {error || !enough ? (
          <p
            role="alert"
            className="rounded-xs border-2 border-error-ink px-4 py-3 text-sm font-semibold text-error-ink"
          >
            {error ?? t('notEnough')}
          </p>
        ) : null}

        <Button
          magnetic
          type="submit"
          size="lg"
          loading={busy}
          disabled={!subjectId || !enough}
          fullWidth
        >
          {t('submit')}
        </Button>
      </form>
    </section>
  );
}
