'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, Clock, SkipForward, XCircle } from 'lucide-react';
import { MathText } from '@/components/math-text';
import { AnswerOption, type AnswerState } from '@/components/ui/answer-option';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import type { BattlePhase, BattleSnapshot } from '@/lib/shared/battle';
import { ANSWER_LETTERS, BATTLE_REVEAL_MS, type Locale } from '@/lib/shared/constants';
import { formatNumber } from '@/lib/shared/format';
import { localize } from '@/lib/shared/localized';
import { cn } from '@/lib/utils';
import { Leaderboard } from '../../_components/leaderboard';
import { TimerRing } from '../../_components/timer-ring';

function optionState(snapshot: BattleSnapshot, phase: BattlePhase, index: number): AnswerState {
  const mine = snapshot.myAnswer?.selectedIndex;
  if (phase !== 'reveal' || !snapshot.reveal) return mine === index ? 'selected' : 'idle';
  if (index === snapshot.reveal.correctIndex) return 'correct';
  if (index === mine) return 'wrong';
  return 'dimmed';
}

export function CountdownSplash({ snapshot, now }: { snapshot: BattleSnapshot; now: number }) {
  const reduceMotion = useReducedMotion();
  const question = snapshot.question;
  if (!question) return null;
  const left = Math.max(1, Math.ceil((Date.parse(question.startsAt) - now) / 1000));
  return (
    <div
      className="flex flex-1 flex-col items-center justify-center gap-4 py-16 text-center"
      role="status"
    >
      <p className="text-lg font-bold text-muted-foreground">
        {question.index + 1}-savol · {question.total} tadan
      </p>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={left}
          initial={reduceMotion ? false : { scale: 1.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={reduceMotion ? { opacity: 0 } : { scale: 0.6, opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="grid size-32 place-items-center rounded-full bg-gradient-primary text-[4rem] leading-none font-extrabold text-primary-foreground tabular-nums shadow-(--elev-primary)"
        >
          {left}
        </motion.span>
      </AnimatePresence>
      <p className="text-base font-semibold">Tayyorlaning!</p>
    </div>
  );
}

interface RoundViewProps {
  snapshot: BattleSnapshot;
  phase: 'question' | 'reveal';
  now: number;
  locale: Locale;
  meId: string;
  onAnswer: (index: number) => void;
  onNext: () => void;
}

export function RoundView({
  snapshot,
  phase,
  now,
  locale,
  meId,
  onAnswer,
  onNext,
}: RoundViewProps) {
  const question = snapshot.question;
  if (!question) return null;
  const revealed = phase === 'reveal' && snapshot.reveal !== null;
  const canAnswer =
    snapshot.isPlayer &&
    phase === 'question' &&
    snapshot.myAnswer === null &&
    now < Date.parse(question.deadline);
  const total = snapshot.players.length;
  const me = snapshot.leaderboard.find((entry) => entry.userId === meId);
  const isLast = question.index + 1 >= question.total;
  const revealLeft = snapshot.revealedAt
    ? Math.max(0, Date.parse(snapshot.revealedAt) + BATTLE_REVEAL_MS - now)
    : BATTLE_REVEAL_MS;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-4">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-muted-foreground">
            {question.index + 1} / {question.total} savol
          </p>
          <Progress
            value={question.index + (revealed ? 1 : 0)}
            max={question.total}
            className="mt-2 h-2"
            aria-label="Battle progressi"
          />
          <p className="mt-2 text-sm font-semibold tabular-nums" aria-live="polite">
            {snapshot.answerCount} / {total} javob berdi
          </p>
        </div>
        {revealed ? (
          <span
            className="grid size-16 shrink-0 place-items-center rounded-full bg-muted text-muted-foreground"
            aria-label="Vaqt tugadi"
          >
            <Clock className="size-7" aria-hidden="true" />
          </span>
        ) : (
          <TimerRing startsAt={question.startsAt} deadline={question.deadline} now={now} />
        )}
      </div>

      <section className="rounded-card border border-border bg-card p-5 shadow-md sm:p-6">
        <h2 className="text-xl leading-snug font-bold text-pretty sm:text-2xl">
          <MathText text={localize(question.text, locale)} />
        </h2>
        {question.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- question images come from storage with unknown sizes
          <img
            src={question.imageUrl}
            alt=""
            className="mt-4 max-h-72 w-full rounded-field object-contain"
          />
        ) : null}
      </section>

      <div className="grid gap-3 sm:grid-cols-2">
        {question.options.map((option, index) => {
          const count = snapshot.reveal?.counts[index] ?? 0;
          return (
            <AnswerOption
              key={index}
              letter={ANSWER_LETTERS[index] ?? 'A'}
              state={optionState(snapshot, phase, index)}
              disabled={!canAnswer}
              onSelect={() => onAnswer(index)}
            >
              <span className="flex items-center gap-3">
                <span className="flex-1">
                  <MathText text={localize(option, locale)} />
                </span>
                {revealed ? (
                  <span
                    className="rounded-full bg-background/70 px-2 py-0.5 text-sm font-extrabold tabular-nums"
                    aria-label={`${count} kishi tanladi`}
                  >
                    {count}
                  </span>
                ) : null}
              </span>
            </AnswerOption>
          );
        })}
      </div>

      {!revealed && snapshot.isPlayer ? (
        <p className="text-center text-sm font-semibold text-muted-foreground" role="status">
          {snapshot.myAnswer
            ? 'Javobingiz qabul qilindi. Natija vaqt tugagach koʻrinadi.'
            : 'Tezroq javob bersangiz, koʻproq ball olasiz.'}
        </p>
      ) : null}

      {revealed ? (
        <>
          {snapshot.isPlayer ? (
            <MyResult points={me?.lastPoints ?? null} correct={me?.lastCorrect ?? null} />
          ) : null}
          {snapshot.reveal?.explanation ? (
            <p className="rounded-field bg-muted px-4 py-3 text-sm">
              <span className="font-bold">Izoh: </span>
              {localize(snapshot.reveal.explanation, locale)}
            </p>
          ) : null}
          <section aria-labelledby="round-board">
            <h2 id="round-board" className="mb-3 text-lg font-extrabold">
              Reyting
            </h2>
            <Leaderboard entries={snapshot.leaderboard} meId={meId} limit={5} showLast />
          </section>
          <div className="flex flex-col items-center gap-3">
            {snapshot.isHost ? (
              <Button
                size="lg"
                fullWidth
                className="sm:w-auto"
                rightIcon={<SkipForward />}
                onClick={onNext}
              >
                {isLast ? 'Natijalarni koʻrsatish' : 'Keyingi savol'}
              </Button>
            ) : null}
            <p className="text-sm font-semibold text-muted-foreground tabular-nums" role="status">
              {isLast ? 'Yakuniy natijalar' : 'Keyingi savol'} {Math.ceil(revealLeft / 1000)}{' '}
              soniyadan keyin
            </p>
          </div>
        </>
      ) : null}
    </div>
  );
}

function MyResult({ points, correct }: { points: number | null; correct: boolean | null }) {
  const reduceMotion = useReducedMotion();
  const tone =
    correct === true
      ? 'bg-success-soft text-success-ink'
      : correct === false
        ? 'bg-error-soft text-error-ink'
        : 'bg-muted text-muted-foreground';
  return (
    <motion.p
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        'flex items-center justify-center gap-2 rounded-card px-4 py-3 text-lg font-extrabold',
        tone,
      )}
      role="status"
    >
      {correct === true ? (
        <>
          <CheckCircle2 className="size-6" aria-hidden="true" />
          Toʻgʻri! +{formatNumber(points ?? 0)} ball
        </>
      ) : correct === false ? (
        <>
          <XCircle className="size-6" aria-hidden="true" />
          Notoʻgʻri javob
        </>
      ) : (
        <>
          <Clock className="size-6" aria-hidden="true" />
          Javob bermadingiz
        </>
      )}
    </motion.p>
  );
}
