'use client';

import { motion } from 'framer-motion';
import { Check, RotateCcw, Timer, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { BATTLE_QUESTION_TIME_MS } from '@/lib/shared/constants';
import { battlePoints } from '@/lib/shared/battle';
import { cn } from '@/lib/utils';

// A demo question written for the landing page; real games run on the server.
const QUESTION = {
  text: 'Choose the correct form: “If I ___ more time, I would learn Japanese.”',
  options: ['have', 'had', 'will have', 'would have'],
  correct: 1,
};
const BOTS = [
  { name: 'Madina', ms: 4200, right: true },
  { name: 'Jasur', ms: 6100, right: false },
  { name: 'Nilufar', ms: 8800, right: true },
];

export function BattleDemo() {
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  const [answer, setAnswer] = useState<{ index: number; ms: number } | null>(null);
  const frame = useRef<number>(0);

  const elapsed = startedAt ? Math.min(BATTLE_QUESTION_TIME_MS, now - startedAt) : 0;
  const finished = startedAt !== null && (answer !== null || elapsed >= BATTLE_QUESTION_TIME_MS);

  useEffect(() => {
    if (startedAt === null || finished) return;
    const tick = () => {
      setNow(Date.now());
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame.current);
  }, [startedAt, finished]);

  const start = () => {
    setAnswer(null);
    setNow(Date.now());
    setStartedAt(Date.now());
  };

  const pick = (index: number) => {
    if (!startedAt || finished) return;
    setAnswer({ index, ms: Date.now() - startedAt });
  };

  const myPoints = answer ? battlePoints(answer.index === QUESTION.correct, answer.ms) : 0;
  const board = [
    ...BOTS.map((bot) => ({ name: bot.name, points: battlePoints(bot.right, bot.ms), me: false })),
    { name: 'Siz', points: myPoints, me: true },
  ].sort((a, b) => b.points - a.points);
  const secondsLeft = Math.ceil((BATTLE_QUESTION_TIME_MS - elapsed) / 1000);

  return (
    <div className="rounded-card border border-border bg-card p-5 shadow-(--elev-md) sm:p-6">
      {startedAt === null ? (
        <div className="flex flex-col items-center gap-4 py-8 text-center">
          <p className="text-lg font-bold text-balance">
            Bitta savol, 15 soniya va uchta raqib. Tez va toʻgʻri javob koʻproq ball beradi.
          </p>
          <Button size="lg" onClick={start}>
            Sinab koʻrish
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-[1.4fr_1fr]">
          <div>
            <div className="flex items-center justify-between text-sm font-bold">
              <span className="text-muted-foreground">IELTS · Shart gaplar</span>
              <span className="flex items-center gap-1 tabular-nums">
                <Timer className="size-4" aria-hidden="true" />
                {finished ? '—' : `${secondsLeft} s`}
              </span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary transition-[width] duration-100"
                style={{ width: `${100 - (elapsed / BATTLE_QUESTION_TIME_MS) * 100}%` }}
              />
            </div>
            <p className="mt-4 text-lg font-extrabold">{QUESTION.text}</p>
            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {QUESTION.options.map((option, index) => {
                const isCorrect = finished && index === QUESTION.correct;
                const isWrongPick =
                  finished && answer?.index === index && index !== QUESTION.correct;
                return (
                  <button
                    key={option}
                    type="button"
                    disabled={finished}
                    onClick={() => pick(index)}
                    className={cn(
                      'flex min-h-14 items-center gap-3 rounded-field border-2 px-4 text-left font-bold transition-colors',
                      'focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
                      isCorrect
                        ? 'border-success bg-success-soft'
                        : isWrongPick
                          ? 'border-error bg-error-soft'
                          : 'border-border hover:border-primary/60 enabled:cursor-pointer',
                    )}
                  >
                    {option}
                    {isCorrect ? (
                      <Check className="ml-auto size-5 text-success-ink" aria-label="Toʻgʻri" />
                    ) : null}
                    {isWrongPick ? (
                      <X className="ml-auto size-5 text-error-ink" aria-label="Notoʻgʻri" />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <p className="font-extrabold">{finished ? 'Natija' : 'Raqiblar javob bermoqda…'}</p>
            <ol className="mt-3 flex flex-col gap-2">
              {(finished ? board : board.filter((row) => !row.me)).map((row, index) => (
                <motion.li
                  layout
                  key={row.name}
                  className={cn(
                    'flex min-h-12 items-center gap-3 rounded-field bg-muted/60 px-3 font-bold',
                    row.me && 'bg-primary-soft ring-2 ring-primary/40',
                  )}
                >
                  <span className="w-5 text-muted-foreground tabular-nums">
                    {finished ? index + 1 : '·'}
                  </span>
                  {row.name}
                  <span className="ml-auto tabular-nums">{finished ? row.points : '?'}</span>
                </motion.li>
              ))}
            </ol>
            {finished ? (
              <div className="mt-4 flex flex-col gap-2">
                <p className="text-sm text-muted-foreground">
                  {answer
                    ? answer.index === QUESTION.correct
                      ? `${(answer.ms / 1000).toFixed(1)} s ichida toʻgʻri javob: ${myPoints} ball.`
                      : 'Bu safar notoʻgʻri. Shart gapning 2-turida «had» ishlatiladi.'
                    : 'Vaqt tugadi.'}
                </p>
                <Button variant="secondary" leftIcon={<RotateCcw />} onClick={start}>
                  Yana bir bor
                </Button>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
