'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Crown, Lightbulb, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { AnswerOption, type AnswerState } from '@/components/ui/answer-option';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { ANSWER_LETTERS } from '@/lib/shared/constants';
import { Section } from './section';

const question = {
  text: 'Agar 2x + 6 = 14 boʻlsa, x nechaga teng?',
  options: ['3', '4', '5', '8'],
  // In the product the verdict comes from the server after answering; this demo fakes that call.
  correctIndex: 1,
  shortExplanation: '2x = 14 − 6 = 8, demak x = 8 : 2 = 4.',
} as const;

type Phase =
  { kind: 'idle' } | { kind: 'checking'; chosen: number } | { kind: 'done'; chosen: number };

function stateFor(index: number, phase: Phase): AnswerState {
  if (phase.kind === 'idle') return 'idle';
  if (phase.kind === 'checking') return index === phase.chosen ? 'selected' : 'idle';
  if (index === question.correctIndex) return 'correct';
  if (index === phase.chosen) return 'wrong';
  return 'dimmed';
}

export function AnswersSection() {
  const [phase, setPhase] = useState<Phase>({ kind: 'idle' });

  const choose = (index: number) => {
    setPhase({ kind: 'checking', chosen: index });
    window.setTimeout(() => setPhase({ kind: 'done', chosen: index }), 450);
  };

  const isCorrect = phase.kind === 'done' && phase.chosen === question.correctIndex;

  return (
    <Section
      id="answers"
      title="Варианты ответа"
      description="Строки бланка: буква в напечатанном кружке, пунктирная линия под ответом. Выбранный ответ обводится ручкой, верный получает зелёную галочку, неверный перечёркивается красным и вздрагивает. Подробный разбор для бесплатных показан размытым."
    >
      <div className="mx-auto max-w-xl rounded-card border border-border bg-card p-5 shadow-md sm:p-6">
        <div className="mb-5 flex items-center gap-4">
          <Progress value={3} max={10} aria-label="Savol 3 / 10" />
          <span className="shrink-0 text-sm font-bold text-muted-foreground tabular-nums">
            3 / 10
          </span>
        </div>

        <h3 className="mb-5 text-lg font-bold text-pretty">{question.text}</h3>

        <div className="flex flex-col gap-3" role="group" aria-label="Javob variantlari">
          {question.options.map((option, index) => (
            <AnswerOption
              key={option}
              letter={ANSWER_LETTERS[index] ?? 'A'}
              state={stateFor(index, phase)}
              disabled={phase.kind !== 'idle'}
              onSelect={() => choose(index)}
            >
              {option}
            </AnswerOption>
          ))}
        </div>

        <AnimatePresence initial={false}>
          {phase.kind === 'done' ? (
            <motion.div
              key="explanation"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="mt-6 flex flex-col gap-4"
              aria-live="polite"
            >
              <div
                className={
                  isCorrect
                    ? 'rounded-field bg-success-soft p-4 text-success-ink'
                    : 'rounded-field bg-error-soft p-4 text-error-ink'
                }
              >
                <p className="font-extrabold">{isCorrect ? 'Toʻgʻri!' : 'Notoʻgʻri'}</p>
                <p className="mt-1 text-sm font-medium text-foreground">
                  {question.shortExplanation}
                </p>
              </div>

              <div className="relative overflow-hidden rounded-field border border-border">
                <div aria-hidden="true" className="space-y-2 p-4 blur-[6px] select-none">
                  <p className="font-bold">1-qadam. Nomaʼlumni ajratamiz</p>
                  <p className="text-sm">2x + 6 − 6 = 14 − 6, yaʼni 2x = 8.</p>
                  <p className="font-bold">2-qadam. Ikkala tomonni 2 ga boʻlamiz</p>
                  <p className="text-sm">x = 4. Tekshiruv: 2 · 4 + 6 = 14.</p>
                </div>
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-card/60 p-4 text-center">
                  <Badge variant="pro">
                    <Crown /> PRO
                  </Badge>
                  <p className="text-sm font-semibold">Toʻliq yechim qadamma-qadam</p>
                  <Button variant="pro" size="sm" leftIcon={<Lightbulb />}>
                    PRO bilan ochish
                  </Button>
                </div>
              </div>

              <Button
                variant="outline"
                leftIcon={<RotateCcw />}
                onClick={() => setPhase({ kind: 'idle' })}
                className="self-start"
              >
                Qayta urinish
              </Button>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>
    </Section>
  );
}
