'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, Swords, Timer } from 'lucide-react';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

const OPTIONS = ['12', '16', '20', '24'];
const CORRECT = 2;
const PLAYERS = [
  { name: 'Madina', start: 1840, gain: 910 },
  { name: 'Siz', start: 1720, gain: 960 },
  { name: 'Jasur', start: 1790, gain: 0 },
  { name: 'Nilufar', start: 1510, gain: 820 },
];

/** A looping, silent Mini App battle: question → answer → reveal → leaderboard reshuffle. */
export function PhoneMockup() {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0); // 0 question, 1 picked, 2 reveal, 3 board

  useEffect(() => {
    if (reduce) {
      setStep(3);
      return;
    }
    const durations = [2200, 1200, 1800, 2600];
    const timer = setTimeout(() => setStep((current) => (current + 1) % 4), durations[step]);
    return () => clearTimeout(timer);
  }, [step, reduce]);

  const board = PLAYERS.map((player) => ({
    ...player,
    score: step === 3 ? player.start + player.gain : player.start,
  })).sort((a, b) => b.score - a.score);

  return (
    <div
      aria-hidden="true"
      className="relative mx-auto w-[17.5rem] rounded-[2.75rem] border-[10px] border-[#14121f] bg-[#14121f] shadow-[0_40px_80px_-30px_rgb(76_60_220/0.55)] sm:w-[19rem]"
    >
      <div className="absolute top-2 left-1/2 z-10 h-5 w-24 -translate-x-1/2 rounded-full bg-[#14121f]" />
      <div className="flex h-[34rem] flex-col overflow-hidden rounded-[2.1rem] bg-[#f6f5ff] p-4 pt-9 text-[#1b1830] sm:h-[36rem]">
        <div className="flex items-center justify-between text-xs font-bold">
          <span className="flex items-center gap-1 text-[#6d5ef5]">
            <Swords className="size-4" /> Battle 482 913
          </span>
          <span className="flex items-center gap-1 rounded-full bg-white px-2 py-1 shadow-sm">
            <Timer className="size-3.5" /> {step === 0 ? '0:11' : '0:08'}
          </span>
        </div>

        <AnimatePresence mode="wait">
          {step < 3 ? (
            <motion.div
              key="question"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="mt-4 flex flex-1 flex-col"
            >
              <p className="text-xs font-semibold text-[#6b6787]">3 / 10 savol · Progressiyalar</p>
              <p className="mt-2 text-lg leading-snug font-extrabold">
                Arifmetik progressiyada a₁ = 4, d = 4. a₅ nechiga teng?
              </p>
              <div className="mt-4 flex flex-col gap-2">
                {OPTIONS.map((option, index) => {
                  const picked = step >= 1 && index === CORRECT;
                  const revealed = step === 2 && index === CORRECT;
                  return (
                    <div
                      key={option}
                      className={cn(
                        'flex h-12 items-center gap-3 rounded-2xl border-2 bg-white px-3 font-bold transition-colors duration-300',
                        revealed
                          ? 'border-[#16c784] bg-[#e7fbf2]'
                          : picked
                            ? 'border-[#6d5ef5] bg-[#efedff]'
                            : 'border-[#e6e3f5]',
                      )}
                    >
                      <span className="grid size-7 place-items-center rounded-lg bg-[#f0eefc] text-xs">
                        {'ABCD'[index]}
                      </span>
                      {option}
                      {revealed ? <Check className="ml-auto size-5 text-[#16c784]" /> : null}
                    </div>
                  );
                })}
              </div>
              {step === 2 ? (
                <motion.p
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mt-auto rounded-2xl bg-[#16c784] py-3 text-center font-extrabold text-white"
                >
                  +960 ball · eng tez!
                </motion.p>
              ) : null}
            </motion.div>
          ) : (
            <motion.div
              key="board"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="mt-4 flex flex-1 flex-col"
            >
              <p className="text-lg font-extrabold">Reyting</p>
              <ul className="mt-3 flex flex-col gap-2">
                {board.map((player, index) => (
                  <motion.li
                    layout
                    key={player.name}
                    transition={{ type: 'spring', stiffness: 260, damping: 26 }}
                    className={cn(
                      'flex h-12 items-center gap-3 rounded-2xl bg-white px-3 font-bold shadow-sm',
                      player.name === 'Siz' && 'ring-2 ring-[#6d5ef5]',
                    )}
                  >
                    <span className="w-5 text-center text-[#6b6787]">{index + 1}</span>
                    <span className="grid size-8 place-items-center rounded-full bg-[#efedff] text-xs text-[#6d5ef5]">
                      {player.name.slice(0, 2).toUpperCase()}
                    </span>
                    {player.name}
                    <span className="ml-auto tabular-nums">
                      {player.score.toLocaleString('ru-RU')}
                    </span>
                  </motion.li>
                ))}
              </ul>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
