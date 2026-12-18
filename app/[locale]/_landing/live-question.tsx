'use client';

import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { AnswerOption, type AnswerState } from '@/components/ui/answer-option';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { apiFetch, ApiRequestError } from '@/lib/client/api';
import { ANSWER_LETTERS, FREE_DAILY_QUESTION_LIMIT } from '@/lib/shared/constants';
import {
  GUEST_QUESTION_SECONDS,
  type GuestAnswerRequest,
  type GuestQuestion,
  type GuestVerdict,
} from '@/lib/shared/guest-question';
import { cn } from '@/lib/utils';

type Phase = 'waiting' | 'running' | 'checking' | 'done' | 'loading';

const KEY_TO_INDEX: Record<string, number> = {
  '1': 0,
  '2': 1,
  '3': 2,
  '4': 3,
  a: 0,
  b: 1,
  c: 2,
  d: 3,
};

function typingInField(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName);
}

/**
 * A real question from the bank on the landing page: four options, 15 seconds, checked on the
 * server. The right answer reaches the browser only in the reply to an answer. The clock starts
 * when the question is on screen; the choice shows at once, before the server replies.
 */
export function LiveQuestion({ initial }: { initial: GuestQuestion | null }) {
  const t = useTranslations('landingLive');
  const [question, setQuestion] = useState(initial);
  const [phase, setPhase] = useState<Phase>('waiting');
  const [picked, setPicked] = useState<number | null>(null);
  const [verdict, setVerdict] = useState<GuestVerdict | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [left, setLeft] = useState(GUEST_QUESTION_SECONDS);
  const [visible, setVisible] = useState(false);
  const deadline = useRef<number | null>(null);
  const root = useRef<HTMLDivElement>(null);

  // The clock starts once at least half of the question is on screen.
  useEffect(() => {
    const node = root.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(Boolean(entry?.isIntersecting)),
      {
        threshold: 0.5,
      },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (phase === 'waiting' && visible && question) {
      deadline.current = Date.now() + GUEST_QUESTION_SECONDS * 1000;
      setLeft(GUEST_QUESTION_SECONDS);
      setPhase('running');
    }
  }, [phase, visible, question]);

  const submit = useCallback(
    async (answer: number | null) => {
      if (!question) return;
      setPicked(answer);
      setPhase('checking');
      setError(null);
      try {
        const body: GuestAnswerRequest = { questionId: question.id, answer };
        const result = await apiFetch<GuestVerdict>('/api/public/question/answer', {
          method: 'POST',
          body: JSON.stringify(body),
        });
        setVerdict(result);
        setPhase('done');
      } catch (failure) {
        setError(failure instanceof ApiRequestError ? failure.message : null);
        setPicked(null);
        setPhase(answer === null ? 'done' : 'running');
      }
    },
    [question],
  );

  // Countdown; at zero the server is asked for the right answer with no choice.
  useEffect(() => {
    if (phase !== 'running') return;
    const tick = () => {
      const seconds = Math.max(0, Math.ceil(((deadline.current ?? 0) - Date.now()) / 1000));
      setLeft(seconds);
      if (seconds === 0) void submit(null);
    };
    tick();
    const id = window.setInterval(tick, 250);
    return () => window.clearInterval(id);
  }, [phase, submit]);

  const choose = useCallback(
    (index: number) => {
      if (phase !== 'running' && phase !== 'waiting') return;
      void submit(index);
    },
    [phase, submit],
  );

  const next = useCallback(async () => {
    setPhase('loading');
    setError(null);
    try {
      const params = question ? `?exclude=${encodeURIComponent(question.id)}` : '';
      const fresh = await apiFetch<GuestQuestion>(`/api/public/question${params}`);
      setQuestion(fresh);
      setPicked(null);
      setVerdict(null);
      setPhase('waiting');
    } catch (failure) {
      setError(failure instanceof ApiRequestError ? failure.message : null);
      setPhase('done');
    }
  }, [question]);

  // Keys 1–4 or A–D answer while the question is on screen; → takes the next one afterwards.
  useEffect(() => {
    if (!visible) return;
    function onKey(event: KeyboardEvent) {
      if (event.altKey || event.ctrlKey || event.metaKey || typingInField(event.target)) return;
      const index = KEY_TO_INDEX[event.key.toLowerCase()];
      if (index !== undefined) {
        event.preventDefault();
        choose(index);
      } else if (event.key === 'ArrowRight' && phase === 'done') {
        event.preventDefault();
        void next();
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [visible, phase, choose, next]);

  function stateOf(index: number): AnswerState {
    if (!verdict) return picked === index ? 'selected' : 'idle';
    if (index === verdict.correctIndex) return 'correct';
    if (index === verdict.chosenIndex) return 'wrong';
    return 'dimmed';
  }

  const letter = verdict ? ANSWER_LETTERS[verdict.correctIndex] : undefined;
  const status = !verdict
    ? null
    : verdict.chosenIndex === null
      ? t('timeUp', { letter: letter ?? '' })
      : verdict.isCorrect
        ? t('correct')
        : t('wrong', { letter: letter ?? '' });

  return (
    <div
      ref={root}
      className="light flex flex-col gap-6 rounded-card bg-background p-6 text-foreground sm:p-8"
      aria-busy={phase === 'loading' || phase === 'checking'}
    >
      {question && phase !== 'loading' ? (
        <>
          <div className="flex items-start justify-between gap-4">
            <p className="text-sm text-ink-soft">
              <span className="block font-semibold text-foreground">{t('label')}</span>
              {t('source', { exam: question.exam, subject: question.subject })}
            </p>
            <p
              className={cn(
                'data text-3xl leading-none font-semibold tabular-nums transition-colors duration-150',
                phase === 'running' && left <= 5 && 'text-error-ink',
              )}
              aria-label={t('timer', { seconds: left })}
              role="timer"
            >
              {String(phase === 'done' && !verdict ? 0 : left).padStart(2, '0')}
            </p>
          </div>

          {/* The bar empties in one linear run; reduced motion keeps only the number. */}
          <div className="h-1 bg-surface-2" aria-hidden="true">
            <div
              key={question.id}
              className={cn(
                'h-full origin-left bg-foreground motion-reduce:hidden',
                phase === 'running' || phase === 'checking' || phase === 'done'
                  ? 'scale-x-0 transition-transform ease-linear'
                  : 'scale-x-100',
                (phase === 'checking' || phase === 'done') && 'transition-none',
              )}
              style={
                phase === 'running'
                  ? { transitionDuration: `${GUEST_QUESTION_SECONDS * 1000}ms` }
                  : phase === 'checking' || phase === 'done'
                    ? { transform: `scaleX(${left / GUEST_QUESTION_SECONDS})` }
                    : undefined
              }
            />
          </div>

          <p className="text-lg font-semibold text-pretty">{question.text}</p>

          <div className="flex flex-col gap-2">
            {question.options.map((option, index) => (
              <AnswerOption
                key={`${question.id}-${index}`}
                letter={ANSWER_LETTERS[index]!}
                state={stateOf(index)}
                disabled={phase === 'checking' || phase === 'done'}
                onSelect={() => choose(index)}
              >
                {option}
              </AnswerOption>
            ))}
          </div>

          <div aria-live="polite" className="flex flex-col gap-4">
            {status ? <p className="font-semibold">{status}</p> : null}
            {verdict?.explanation ? (
              <div className="border-t border-border pt-4">
                <h3 className="font-sans text-sm font-semibold text-ink-soft">
                  {t('explanation')}
                </h3>
                <p className="mt-2 text-base text-pretty">{verdict.explanation}</p>
              </div>
            ) : null}
            {error ? <p className="text-sm font-semibold text-error-ink">{error}</p> : null}
          </div>

          {phase === 'done' ? (
            <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
              <Button asChild>
                <Link href="/login">{t('continue', { count: FREE_DAILY_QUESTION_LIMIT })}</Link>
              </Button>
              <Button variant="ghost" onClick={() => void next()}>
                {t('another')}
              </Button>
            </div>
          ) : (
            <p className="hidden text-xs text-ink-soft md:block">{t('keys')}</p>
          )}
        </>
      ) : phase === 'loading' ? (
        <div className="flex flex-col gap-4" aria-label={t('loading')}>
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-6 w-full" />
          {ANSWER_LETTERS.map((key) => (
            <Skeleton key={key} className="h-16 w-full" />
          ))}
        </div>
      ) : (
        <p className="text-base">{error ?? t('empty')}</p>
      )}
    </div>
  );
}
