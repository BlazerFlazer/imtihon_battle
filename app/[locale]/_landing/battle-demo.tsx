'use client';

import { motion } from 'framer-motion';
import { RotateCcw, Timer } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import { AnswerOption, type AnswerState } from '@/components/ui/answer-option';
import { Button } from '@/components/ui/button';
import { DEMO_CARD_CLASS, DemoIntro } from './battle-demo-intro';
import { Progress } from '@/components/ui/progress';
import { ANSWER_LETTERS, BATTLE_QUESTION_TIME_MS } from '@/lib/shared/constants';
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

/** Loaded on demand by BattleDemoLazy; `autoStart` when "Sinab koʻrish" was pressed before that. */
export function BattleDemo({ autoStart = false }: { autoStart?: boolean }) {
  const [startedAt, setStartedAt] = useState<number | null>(() => (autoStart ? Date.now() : null));
  const [now, setNow] = useState(() => (autoStart ? Date.now() : 0));
  const [answer, setAnswer] = useState<{ index: number; ms: number } | null>(null);
  const frame = useRef<number>(0);
  const t = useTranslations('landingDemo');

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
    { name: t('you'), points: myPoints, me: true },
  ].sort((a, b) => b.points - a.points);
  const secondsLeft = Math.ceil((BATTLE_QUESTION_TIME_MS - elapsed) / 1000);

  const optionState = (index: number): AnswerState => {
    if (!finished) return 'idle';
    if (index === QUESTION.correct) return 'correct';
    if (answer?.index === index) return 'wrong';
    return 'dimmed';
  };

  return (
    <div className={DEMO_CARD_CLASS}>
      {startedAt === null ? (
        <DemoIntro onStart={start} />
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-[1.4fr_1fr]">
          <div>
            <div className="flex items-center justify-between text-sm font-bold">
              <span className="text-muted-foreground">{t('topic')}</span>
              <span className="flex items-center gap-1 tabular-nums">
                <Timer className="size-4" aria-hidden="true" />
                {finished ? '—' : `${secondsLeft} s`}
              </span>
            </div>
            <Progress
              className="mt-2"
              value={BATTLE_QUESTION_TIME_MS - elapsed}
              max={BATTLE_QUESTION_TIME_MS}
              tone={secondsLeft <= 5 && !finished ? 'warning' : 'primary'}
              indicatorClassName="duration-100"
              aria-label={t('timeLeft')}
            />
            <p className="mt-4 text-lg font-bold text-pretty">{QUESTION.text}</p>
            <div className="mt-3 flex flex-col" role="group" aria-label={t('options')}>
              {QUESTION.options.map((option, index) => (
                <AnswerOption
                  key={option}
                  letter={ANSWER_LETTERS[index] ?? 'A'}
                  state={optionState(index)}
                  disabled={finished}
                  onSelect={() => pick(index)}
                  className="min-h-14"
                >
                  {option}
                </AnswerOption>
              ))}
            </div>
          </div>
          <div>
            <p className="font-bold">
              {finished ? t('result') : <span className="text-shimmer">{t('waiting')}</span>}
            </p>
            <ol className="mt-3 flex flex-col gap-2">
              {(finished ? board : board.filter((row) => !row.me)).map((row, index) => (
                <motion.li
                  layout
                  key={row.name}
                  className={cn(
                    // Paper strips; the leader's strip runs hot.
                    'flex min-h-12 items-center gap-3 rounded-[4px] border border-border bg-paper-2 px-3 font-bold',
                    finished && index === 0 && 'border-edge bg-marker text-[#1c2340]',
                    row.me && 'outline-2 outline-offset-2 outline-ring outline-solid',
                  )}
                >
                  <span className="w-5 tabular-nums opacity-70">{finished ? index + 1 : '·'}</span>
                  {row.name}
                  <span className="ml-auto tabular-nums">{finished ? row.points : '?'}</span>
                </motion.li>
              ))}
            </ol>
            {finished ? (
              <div className="mt-4 flex flex-col gap-3">
                <p className="text-sm text-muted-foreground">
                  {answer
                    ? answer.index === QUESTION.correct
                      ? t('right', { seconds: (answer.ms / 1000).toFixed(1), points: myPoints })
                      : t('wrong')
                    : t('timeUp')}
                </p>
                <Button variant="secondary" leftIcon={<RotateCcw />} onClick={start}>
                  {t('again')}
                </Button>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
