'use client';

import { AnimatePresence, motion, Reorder, useReducedMotion } from 'framer-motion';
import { GripVertical, Menu, Moon, Sun, Trash2, Volume2, VolumeX, X } from 'lucide-react';
import { useState, type MouseEvent, type ReactNode } from 'react';
import { toast } from 'sonner';
import { AvatarStack } from '@/components/motion/avatar-stack';
import { CheckDraw } from '@/components/motion/check-draw';
import { CopyButton } from '@/components/motion/copy-button';
import { DissolveInput } from '@/components/motion/dissolve-input';
import { useFlights } from '@/components/motion/fly-to';
import { IconSwap } from '@/components/motion/icon-swap';
import { MoreArrow } from '@/components/motion/more-arrow';
import { RevealText } from '@/components/motion/reveal-text';
import { ScrambleText } from '@/components/motion/scramble-text';
import { SwapText } from '@/components/motion/swap-text';
import { TiltCard } from '@/components/motion/tilt-card';
import { useShake } from '@/components/motion/use-shake';
import { ThemeToggle } from '@/components/theme-toggle';
import { AnimatedNumber } from '@/components/ui/animated-number';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { burstFrom } from '@/lib/client/confetti';
import { exit, spring } from '@/lib/motion';

const PEOPLE = [
  'Madina K.',
  'Aziz T.',
  'Diyorbek S.',
  'Oydin V.',
  'Akmal X.',
  'Zarina A.',
  'Javohir E.',
  'Gulnora A.',
].map((name, index) => ({ id: String(index), name }));

/** One numbered demo with a "Replay" button that remounts it. */
function Demo({
  n,
  title,
  where,
  children,
}: {
  n: number | string;
  title: string;
  where: string;
  children: (replay: number) => ReactNode;
}) {
  const [key, setKey] = useState(0);
  return (
    <section className="flex flex-col gap-4 rounded-card border-2 border-edge bg-card p-5 shadow-(--elev-sticker)">
      <header className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg">
            <span className="mr-2 font-hand text-2xl text-error-ink">{n}.</span>
            {title}
          </h2>
          <p className="text-sm text-ink-soft">{where}</p>
        </div>
        <Button size="sm" variant="ghost" onClick={() => setKey((value) => value + 1)}>
          Повторить
        </Button>
      </header>
      <div key={key} className="flex min-h-24 flex-wrap items-center gap-4">
        {children(key)}
      </div>
    </section>
  );
}

function OdometerDemo() {
  const [value, setValue] = useState(1280);
  return (
    <>
      <span className="text-4xl font-display text-primary-ink">
        <AnimatedNumber value={value} suffix=" XP" />
      </span>
      <Button size="sm" onClick={() => setValue((v) => v + Math.ceil(Math.random() * 120))}>
        +XP
      </Button>
      <Button size="sm" variant="secondary" onClick={() => setValue((v) => Math.max(0, v - 95))}>
        −95
      </Button>
    </>
  );
}

function StateButtonDemo() {
  const [state, setState] = useState<'idle' | 'busy' | 'done'>('idle');
  const run = () => {
    if (state !== 'idle') return setState('idle');
    setState('busy');
    setTimeout(() => setState('done'), 900);
  };
  return (
    <Button variant={state === 'done' ? 'success' : 'primary'} onClick={run}>
      <SwapText>
        {state === 'idle' ? 'Javob berish' : state === 'busy' ? 'Tekshirilmoqda…' : 'Toʻgʻri!'}
      </SwapText>
    </Button>
  );
}

function IconSwapDemo() {
  const [on, setOn] = useState(false);
  const [sound, setSound] = useState(true);
  const [menu, setMenu] = useState(false);
  return (
    <>
      <Button variant="secondary" size="icon" aria-label="Тема" onClick={() => setOn((v) => !v)}>
        <IconSwap swapKey={on ? 'moon' : 'sun'}>{on ? <Moon /> : <Sun />}</IconSwap>
      </Button>
      <Button variant="secondary" size="icon" aria-label="Звук" onClick={() => setSound((v) => !v)}>
        <IconSwap swapKey={sound ? 'on' : 'off'}>{sound ? <Volume2 /> : <VolumeX />}</IconSwap>
      </Button>
      <Button variant="secondary" size="icon" aria-label="Меню" onClick={() => setMenu((v) => !v)}>
        <IconSwap swapKey={menu ? 'x' : 'menu'}>{menu ? <X /> : <Menu />}</IconSwap>
      </Button>
    </>
  );
}

function ShakeDemo() {
  const { controls, shake } = useShake();
  const [error, setError] = useState(false);
  return (
    <motion.div animate={controls} className="flex flex-col gap-2">
      <input
        aria-invalid={error || undefined}
        defaultValue="12345"
        className="h-12 w-48 border-b-2 border-input bg-transparent px-1 font-display text-2xl tracking-[0.3em] outline-none aria-invalid:border-error-ink aria-invalid:bg-error-soft/40"
      />
      <Button
        size="sm"
        variant="destructive"
        onClick={() => {
          setError(true);
          shake();
        }}
      >
        Неверный код
      </Button>
    </motion.div>
  );
}

function ConfettiDemo() {
  return (
    <Button
      size="lg"
      onClick={(event: MouseEvent<HTMLButtonElement>) => void burstFrom(event.currentTarget)}
    >
      1-oʻrin!
    </Button>
  );
}

function FlyDemo() {
  const flights = useFlights();
  const [score, setScore] = useState(40);
  const [target, setTarget] = useState<HTMLSpanElement | null>(null);
  return (
    <>
      <span ref={setTarget} className="font-display text-3xl text-primary-ink">
        <AnimatedNumber value={score} fromZero={false} />
      </span>
      {['A', 'B', 'C'].map((letter) => (
        <Button
          key={letter}
          variant="secondary"
          onClick={(event) =>
            flights.launch(event.currentTarget, target, '+10 XP', () => setScore((s) => s + 10))
          }
        >
          {letter}
        </Button>
      ))}
      {flights.layer}
    </>
  );
}

function SkeletonDemo() {
  const [ready, setReady] = useState(false);
  return (
    <div className="grid w-full gap-3">
      <AnimatePresence mode="popLayout" initial={false}>
        {ready ? (
          <motion.div
            key="content"
            initial={{ opacity: 0, filter: 'blur(6px)' }}
            animate={{ opacity: 1, filter: 'blur(0px)' }}
            transition={{ duration: 0.32 }}
            className="rounded-card border border-border p-4"
          >
            <p className="font-bold">Kvadrat tenglamalar</p>
            <p className="text-sm text-ink-soft">12 ta savol · 78%</p>
          </motion.div>
        ) : (
          <motion.div
            key="skeleton"
            exit={{ opacity: 0, filter: 'blur(6px)', transition: exit(0.32) }}
            className="flex flex-col gap-2 rounded-card border border-border p-4"
          >
            <Skeleton className="h-4 w-1/2 rounded-full" />
            <Skeleton className="h-3 w-1/3 rounded-full" />
          </motion.div>
        )}
      </AnimatePresence>
      <Button size="sm" variant="ghost" onClick={() => setReady((v) => !v)}>
        Данные пришли / ушли
      </Button>
    </div>
  );
}

function DissolveDemo() {
  const [value, setValue] = useState('Kvadrat tenglama');
  return (
    <div className="w-72">
      <DissolveInput
        value={value}
        onChange={(event) => setValue(event.target.value)}
        onClear={() => setValue('')}
        clearLabel="Очистить"
        placeholder="Mavzu qidirish"
        textClassName="text-base"
      />
    </div>
  );
}

function DeleteDemo() {
  const reduce = useReducedMotion();
  const [rows, setRows] = useState([
    'Toʻlov #1042',
    'Toʻlov #1043',
    'Toʻlov #1044',
    'Toʻlov #1045',
  ]);
  return (
    <ul className="flex w-full max-w-sm flex-col gap-2">
      <AnimatePresence initial={false}>
        {rows.map((row) => (
          <motion.li
            key={row}
            layout={!reduce}
            exit={
              reduce
                ? { opacity: 0 }
                : {
                    opacity: 0,
                    x: 80,
                    filter: 'blur(4px)',
                    backgroundColor: 'var(--error-soft)',
                    transition: exit(0.32),
                  }
            }
            transition={spring.smooth}
            className="flex items-center justify-between rounded-field border border-border bg-card px-3 py-2"
          >
            {row}
            <button
              type="button"
              aria-label="Удалить"
              className="grid size-9 cursor-pointer place-items-center rounded-full text-error-ink hover:bg-error-soft"
              onClick={() => setRows((list) => list.filter((item) => item !== row))}
            >
              <Trash2 className="size-4" />
            </button>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}

function ReorderDemo() {
  const [items, setItems] = useState(['Algebra', 'Geometriya', 'Trigonometriya', 'Ehtimollar']);
  return (
    <Reorder.Group
      axis="y"
      values={items}
      onReorder={setItems}
      className="flex w-full max-w-sm flex-col gap-2"
    >
      {items.map((item) => (
        <Reorder.Item
          key={item}
          value={item}
          transition={spring.smooth}
          whileDrag={{ scale: 1.03, rotate: 1.5, boxShadow: '4px 8px 0 var(--edge)' }}
          className="flex cursor-grab items-center gap-2 rounded-field border-2 border-edge bg-card px-3 py-2 active:cursor-grabbing"
        >
          <GripVertical className="size-4 text-ink-soft" aria-hidden="true" />
          {item}
        </Reorder.Item>
      ))}
    </Reorder.Group>
  );
}

export function MotionShowcase() {
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-6 px-4 py-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl">Микроанимации</h1>
          <p className="text-ink-soft">
            Токены — <code>lib/motion.ts</code>. Для prefers-reduced-motion остаётся только смена
            прозрачности.
          </p>
        </div>
        <ThemeToggle />
      </header>
      <div className="grid gap-5 md:grid-cols-2">
        <Demo n={1} title="Смена темы кляксой" where="Переключатель темы в шапке и меню профиля">
          {() => <p className="text-sm">Нажмите на солнце или луну под заголовком страницы.</p>}
        </Demo>
        <Demo n={2} title="Одометр" where="XP, очки батла, «осталось», счётчики лендинга">
          {() => <OdometerDemo />}
        </Demo>
        <Demo n={3} title="Расшифровка текста" where="Код комнаты, «1-oʻrin»">
          {() => (
            <>
              <ScrambleText text="482 913" className="text-4xl mark-marker font-mono" />
              <ScrambleText text="1-oʻrin" delayMs={200} className="font-display text-3xl" />
            </>
          )}
        </Demo>
        <Demo n={4} title="3D-наклон с бликом" where="Карточка PRO (только мышь, не в Mini App)">
          {() => (
            <TiltCard className="w-full">
              <div className="edge-glow relative overflow-hidden rounded-card border-2 border-edge bg-gradient-pro p-3">
                <div className="rounded-[6px] border border-white/60 bg-fluted p-6 text-pro-foreground">
                  <p className="font-display text-2xl">PRO</p>
                  <p className="font-semibold">Cheksiz savollar</p>
                </div>
              </div>
            </TiltCard>
          )}
        </Demo>
        <Demo
          n={5}
          title="Смена текста в кнопке"
          where="Проверка ответа, отправка чека, копирование"
        >
          {() => <StateButtonDemo />}
        </Demo>
        <Demo n={6} title="Смена иконки" where="Копирование, тема, звук, меню">
          {() => (
            <>
              <IconSwapDemo />
              <CopyButton
                text="482913"
                label="Nusxa olish"
                copiedLabel="Nusxa olindi"
                failedText="—"
                variant="secondary"
              />
            </>
          )}
        </Demo>
        <Demo
          n={7}
          title="Галочка рисует себя"
          where="Верный ответ, оплата подтверждена, выбор тарифа"
        >
          {() => (
            <>
              <span className="text-success-ink">
                <CheckDraw size="lg" />
              </span>
              <span className="text-success-ink">
                <CheckDraw />
              </span>
              <span className="grid size-6 place-items-center rounded-full border-2 border-edge bg-pen text-white">
                <CheckDraw size="sm" circle={false} className="size-4" />
              </span>
            </>
          )}
        </Demo>
        <Demo n={8} title="Тряска ошибки" where="Неверный ответ, код комнаты, поля форм">
          {() => <ShakeDemo />}
        </Demo>
        <Demo n={9} title="Конфетти из кнопки" where="Победа в батле, PRO, новый уровень, бейдж">
          {() => <ConfettiDemo />}
        </Demo>
        <Demo
          n={10}
          title="Кнопка «+» из жидких чернил"
          where="Дашборд на телефоне, справа над навигацией"
        >
          {() => <p className="text-sm">Откройте дашборд в мобильной ширине и нажмите «+».</p>}
        </Demo>
        <Demo n={11} title="Стопка аватарок" where="Лобби батла (наведите)">
          {() => <AvatarStack people={PEOPLE} max={5} label="Игроки" />}
        </Demo>
        <Demo n={12} title="Карусель с глубиной" where="Бейджи в профиле на телефоне">
          {() => (
            <ul className="depth-carousel w-full">
              {['Birinchi qadam', 'Seriya 7', 'Birinchi gʻalaba', '100 savol', 'Mukammal'].map(
                (name) => (
                  <li
                    key={name}
                    className="grid h-24 place-items-center rounded-card border-2 border-edge bg-card text-center text-sm font-bold"
                  >
                    {name}
                  </li>
                ),
              )}
            </ul>
          )}
        </Demo>
        <Demo n={13} title="Скелетон → контент" where="Каталог, профиль, рейтинг, админка">
          {() => <SkeletonDemo />}
        </Demo>
        <Demo n={14} title="Появление текста" where="Лендинг, приветствие, результаты">
          {() => (
            <p className="font-display text-2xl">
              <RevealText text="Salom, <mark>Madina</mark>!" />
              <br />
              <RevealText
                text="Bugun 15 ta savol sizni kutmoqda"
                delay={120}
                step={30}
                className="font-hand text-xl text-primary-ink"
              />
            </p>
          )}
        </Demo>
        <Demo n={15} title="Мерцающий текст ожидания" where="Лобби, батл, экран проектора">
          {() => (
            <p className="font-hand text-2xl text-primary-ink">
              <span className="text-shimmer">Raqiblar kutilmoqda…</span>
            </p>
          )}
        </Demo>
        <Demo n={16} title="Живое свечение по краю" where="PRO на лендинге и в тарифах">
          {() => (
            <div className="edge-glow relative h-24 w-full rounded-card border-2 border-edge bg-gradient-pro" />
          )}
        </Demo>
        <Demo n={17} title="Меню из кнопки" where="Профиль и язык в шапке">
          {() => <p className="text-sm">Откройте меню профиля или языка в шапке любой страницы.</p>}
        </Demo>
        <Demo n={18} title="Тосты" where="Копирование, отправка, ответы">
          {() => (
            <Button
              variant="secondary"
              onClick={() =>
                toast.success(`Javob qabul qilindi · ${new Date().toLocaleTimeString()}`)
              }
            >
              Показать тост
            </Button>
          )}
        </Demo>
        <Demo n={19} title="Очистка с растворением" where="Код комнаты">
          {() => <DissolveDemo />}
        </Demo>
        <Demo
          n={20}
          title="Удаление со схлопыванием"
          where="Админка: оплаты, жалобы, темы каталога"
        >
          {() => <DeleteDemo />}
        </Demo>
        <Demo
          n={21}
          title="Перетаскивание с подъёмом"
          where="Админка: порядок тем в каталоге (за ручку)"
        >
          {() => <ReorderDemo />}
        </Demo>
        <Demo n={22} title="Ссылка со стрелкой" where="«Barchasi», «Davom etish» на дашборде">
          {() => (
            <a href="#more" className="inline-flex items-center gap-1 link-ink">
              Barchasini koʻrish
              <MoreArrow />
            </a>
          )}
        </Demo>
        <Demo n="+" title="Очки летят к счётчику" where="Тест: от ответа к XP в шапке">
          {() => <FlyDemo />}
        </Demo>
      </div>
    </main>
  );
}
