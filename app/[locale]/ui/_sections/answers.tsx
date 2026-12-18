'use client';

import { motion, useAnimationControls, useReducedMotion } from 'framer-motion';
import { useState } from 'react';
import { AnswerOption, type AnswerState } from '@/components/ui/answer-option';
import { Button } from '@/components/ui/button';
import { ANSWER_LETTERS } from '@/lib/shared/constants';
import { OnBoth, Section, Specimen } from './section';

const states: { state: AnswerState; label: string }[] = [
  { state: 'idle', label: 'Не выбран' },
  { state: 'selected', label: 'Выбран, ждём сервер' },
  { state: 'correct', label: 'Верный' },
  { state: 'wrong', label: 'Неверный' },
  { state: 'dimmed', label: 'Остальные после ответа' },
];

const options = ['1924-yil', '1929-yil', '1936-yil', '1991-yil'];
const CORRECT = 3;

function StaticStates() {
  return (
    <div className="flex flex-col gap-2">
      {states.map(({ state, label }, index) => (
        <AnswerOption key={state} letter={ANSWER_LETTERS[index % 4]!} state={state}>
          {label}
        </AnswerOption>
      ))}
    </div>
  );
}

/** A live question: the choice shows at once, the verdict a moment later, a wrong answer shakes the whole question. */
function LiveQuestion() {
  const [picked, setPicked] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const controls = useAnimationControls();
  const reduce = useReducedMotion();

  function stateOf(index: number): AnswerState {
    if (!checked) return picked === index ? 'selected' : 'idle';
    if (index === CORRECT) return 'correct';
    if (index === picked) return 'wrong';
    return 'dimmed';
  }

  return (
    <motion.div animate={controls} className="flex flex-col gap-4">
      <p className="text-lg font-semibold">Oʻzbekiston mustaqilligi qaysi yili eʼlon qilingan?</p>
      <div className="flex flex-col gap-2">
        {options.map((option, index) => (
          <AnswerOption
            key={option}
            letter={ANSWER_LETTERS[index]!}
            state={stateOf(index)}
            onSelect={() => {
              if (checked) return;
              setPicked(index);
              // The server would answer here; the choice is already on screen.
              window.setTimeout(() => {
                setChecked(true);
                if (index !== CORRECT && !reduce) {
                  void controls.start({
                    x: [0, -12, 10, -6, 3, 0],
                    transition: { duration: 0.4, ease: 'easeOut' },
                  });
                }
              }, 220);
            }}
          >
            {option}
          </AnswerOption>
        ))}
      </div>
      <div>
        <Button
          variant="secondary"
          size="sm"
          disabled={!checked}
          onClick={() => {
            setPicked(null);
            setChecked(false);
          }}
        >
          Qaytadan
        </Button>
      </div>
    </motion.div>
  );
}

export function AnswersSection() {
  return (
    <Section
      id="answers"
      title="Варианты ответа"
      description="Строка на всю ширину, высота от 64 px. Выбор виден сразу, до ответа сервера. Верный ответ заливается зелёным на белом и лаймом на тёмном. Неверный: фуксия, зачёркнутый текст, и трясётся весь вопрос."
    >
      <Specimen label="Все состояния">
        <OnBoth>
          <StaticStates />
        </OnBoth>
      </Specimen>
      <Specimen label="Живой пример: выберите ответ">
        <div className="max-w-xl">
          <LiveQuestion />
        </div>
      </Specimen>
    </Section>
  );
}
