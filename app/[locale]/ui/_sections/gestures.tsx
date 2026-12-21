'use client';

import { useState } from 'react';
import {
  BookmarkSimple,
  ChartBar,
  DotsThree,
  Flag,
  PaperPlane,
  Sword,
  User,
} from '@/components/icons';
import { AvatarStack } from '@/components/motion/avatar-stack';
import { Accordion, AccordionItem } from '@/components/ui/accordion';
import { ActionSheet } from '@/components/ui/action-sheet';
import { AnimatedNumber } from '@/components/ui/animated-number';
import { Breadcrumbs } from '@/components/ui/breadcrumbs';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { PickerWheel } from '@/components/ui/picker-wheel';
import { PressMenu } from '@/components/ui/press-menu';
import { RatingStars } from '@/components/ui/rating-stars';
import { SearchBar, type SearchItem } from '@/components/ui/search-bar';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { toast } from '@/components/ui/toaster';
import { Hint } from '@/components/ui/tooltip';
import { Section, Specimen } from './section';

const range = (from: number, to: number, step = 1) =>
  Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, index) => from + index * step);

const QUESTION_COUNTS = range(5, 30);
const SECONDS = range(10, 30, 5);

const TOPICS: SearchItem[] = [
  { id: '1', label: 'Kvadrat tenglamalar', hint: 'Matematika, DTM' },
  { id: '2', label: 'Logarifmlar', hint: 'Matematika, DTM' },
  { id: '3', label: 'Trigonometriya', hint: 'Matematika, DTM' },
  { id: '4', label: 'Amir Temur davri', hint: 'Oʻzbekiston tarixi, DTM' },
  { id: '5', label: 'Present Perfect', hint: 'Grammar, IELTS' },
  { id: '6', label: 'Reading: True / False / Not Given', hint: 'Reading, IELTS' },
  { id: '7', label: 'Kesim va ega', hint: 'Ona tili, DTM' },
];

const PLAYERS = [
  { id: 'a', name: 'Madina Karimova' },
  { id: 'b', name: 'Javohir Toshmatov' },
  { id: 'c', name: 'Nilufar Ismoilova' },
  { id: 'd', name: 'Sardor Aliyev' },
  { id: 'e', name: 'Dilnoza Rahimova' },
  { id: 'f', name: 'Bekzod Usmonov' },
  { id: 'g', name: 'Kamola Yusupova' },
];

const LEADERS = [
  { place: 1, name: 'Madina K.', xp: 4120 },
  { place: 2, name: 'Javohir T.', xp: 3985 },
  { place: 3, name: 'Nilufar I.', xp: 3610 },
];

export function GesturesSection() {
  const [sheet, setSheet] = useState(false);
  const [questions, setQuestions] = useState(10);
  const [seconds, setSeconds] = useState(15);
  const [goal, setGoal] = useState(20);
  const [difficulty, setDifficulty] = useState(2);
  const [players, setPlayers] = useState(PLAYERS.slice(0, 4));
  const [stars, setStars] = useState<number | null>(null);
  const [notify, setNotify] = useState(true);
  const [sound, setSound] = useState(false);

  return (
    <Section
      id="gestures"
      title="Жесты и выбор"
      description="Двенадцать компонентов для удержания: всё можно сделать мышью, пальцем и клавиатурой. В Mini App каждый важный момент отзывается вибрацией. При reduced motion остаётся только смена прозрачности."
    >
      <Specimen label="Action sheet: «…» у вопроса. Свайп вниз с учётом скорости, Esc, клик мимо">
        <div className="flex items-center gap-4">
          <Button variant="secondary" size="sm" onClick={() => setSheet(true)}>
            <DotsThree className="size-5" />
            Savol menyusi
          </Button>
        </div>
        <ActionSheet
          open={sheet}
          onOpenChange={setSheet}
          title="Kvadrat tenglamalar, 4-savol"
          cancelLabel="Bekor qilish"
          actions={[
            { label: 'Saqlash', icon: BookmarkSimple, onSelect: () => toast.success('Saqlandi') },
            { label: 'Doʻstga yuborish', icon: PaperPlane, onSelect: () => undefined },
            {
              label: 'Xato haqida xabar berish',
              icon: Flag,
              tone: 'destructive',
              onSelect: () => undefined,
            },
          ]}
        />
      </Specimen>

      <Specimen label="Context menu: правый клик или долгое нажатие на строке рейтинга">
        <ol className="max-w-md border-t-2 border-border-strong">
          {LEADERS.map((leader) => (
            <li key={leader.place} className="border-b border-border">
              <PressMenu
                label={leader.name}
                items={[
                  { label: 'Battlega chaqirish', icon: Sword, onSelect: () => undefined },
                  { label: 'Profil', icon: User, onSelect: () => undefined },
                  { label: 'Taqqoslash', icon: ChartBar, onSelect: () => undefined },
                ]}
              >
                <div className="flex min-h-14 items-center gap-4 px-2">
                  <span className="w-6 data text-ink-soft">{leader.place}</span>
                  <span className="flex-1 font-semibold">{leader.name}</span>
                  <span className="data">{leader.xp.toLocaleString('ru-RU')} XP</span>
                </div>
              </PressMenu>
            </li>
          ))}
        </ol>
      </Specimen>

      <Specimen label="Picker wheel: конструктор батла. Колесо мыши, тач, перетаскивание, стрелки">
        <div className="flex flex-wrap items-end gap-10">
          <div className="flex flex-col items-center gap-2">
            <PickerWheel
              values={QUESTION_COUNTS}
              value={questions}
              onChange={setQuestions}
              label="Savollar soni"
            />
            <span className="text-sm font-semibold text-ink-soft">Savollar</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <PickerWheel
              values={SECONDS}
              value={seconds}
              onChange={setSeconds}
              label="Bir savolga vaqt"
              format={(value) => `${value} s`}
            />
            <span className="text-sm font-semibold text-ink-soft">Vaqt</span>
          </div>
          <p className="pb-4 data text-lg">
            {questions} × {seconds} s
          </p>
        </div>
      </Specimen>

      <Specimen label="Slider: ручка тянется при перетаскивании, цифра рядом крутится одометром">
        <div className="flex max-w-md flex-col gap-8">
          <div className="flex items-center gap-6">
            <Slider
              value={goal}
              onValueChange={setGoal}
              min={5}
              max={60}
              step={5}
              label="Kunlik maqsad, daqiqa"
              format={(value) => `${value} daq`}
            />
            <span className="w-24 text-right title text-4xl">
              <AnimatedNumber value={goal} fromZero={false} />
            </span>
          </div>
          <div className="flex items-center gap-6">
            <Slider
              value={difficulty}
              onValueChange={setDifficulty}
              min={1}
              max={3}
              label="Qiyinlik"
              format={(value) => ['Oson', 'Oʻrta', 'Qiyin'][value - 1] ?? ''}
            />
            <span className="w-24 text-right font-semibold">
              {['Oson', 'Oʻrta', 'Qiyin'][difficulty - 1]}
            </span>
          </div>
          <Slider
            value={30}
            onValueChange={() => undefined}
            min={0}
            max={60}
            label="Выключен"
            disabled
          />
        </div>
      </Specimen>

      <Specimen label="Switch: ручка вытягивается при нажатии, лаймовая заливка растекается от неё">
        <div className="flex max-w-md flex-col border-t border-border">
          {[
            { label: 'Kun savoli botda', checked: notify, set: setNotify },
            { label: 'Ovoz', checked: sound, set: setSound },
          ].map((row) => (
            <label
              key={row.label}
              className="flex min-h-14 cursor-pointer items-center justify-between gap-4 border-b border-border"
            >
              <span className="font-semibold">{row.label}</span>
              <Switch checked={row.checked} onCheckedChange={row.set} />
            </label>
          ))}
          <label className="flex min-h-14 items-center justify-between gap-4 border-b border-border text-ink-soft">
            <span className="font-semibold">Недоступен</span>
            <Switch checked disabled />
          </label>
        </div>
      </Specimen>

      <Specimen label="Accordion: открыта одна секция, строки внутри появляются по очереди">
        <Accordion defaultValue="pro" className="max-w-2xl">
          <AccordionItem value="pro" title="PRO nima beradi?">
            <p>Cheksiz savollar, toʻliq yechimlar va xatolar ustida ishlash.</p>
            <p>Reytingdagi oʻrin PRO bilan sotib olinmaydi.</p>
          </AccordionItem>
          <AccordionItem value="streak" title="Seriya qanday saqlanadi?">
            <p>Har kuni kamida bitta savol yeching.</p>
            <p>Haftada bir marta oʻtkazib yuborilgan kun avtomatik muzlatiladi.</p>
          </AccordionItem>
          <AccordionItem value="topics" title="Matematika" meta="12 ta mavzu">
            <p>Kvadrat tenglamalar</p>
            <p>Logarifmlar</p>
            <p>Trigonometriya</p>
            <p>Progressiyalar</p>
          </AccordionItem>
        </Accordion>
      </Specimen>

      <Specimen label="Tooltip: через 400 мс, исчезает сразу, на таче открывается нажатием">
        <div className="flex flex-wrap items-center gap-6">
          <Hint content="Aniqlik: toʻgʻri javoblar / barcha javoblar">
            <button
              type="button"
              className="rounded-xs border-b-2 border-dotted border-border-strong data text-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
            >
              84%
            </button>
          </Hint>
          <Hint content="Tungi boyqush: kechasi 30 ta savolga javob berdingiz">
            <button
              type="button"
              className="rounded-xs border-2 border-border-strong px-3 py-1 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
            >
              Tungi boyqush
            </button>
          </Hint>
        </div>
      </Specimen>

      <Specimen label="Avatar stack: «+N», веер при наведении или фокусе, новый игрок влетает">
        <div className="flex flex-wrap items-center gap-6">
          <AvatarStack people={players} max={5} label="Lobbidagi oʻyinchilar" />
          <Button
            variant="secondary"
            size="sm"
            disabled={players.length >= PLAYERS.length}
            onClick={() => setPlayers((list) => [PLAYERS[list.length]!, ...list])}
          >
            Qoʻshilish
          </Button>
          <Button
            variant="ghost"
            size="sm"
            disabled={players.length <= 1}
            onClick={() => setPlayers((list) => list.slice(1))}
          >
            Chiqish
          </Button>
        </div>
      </Specimen>

      <Specimen label="Search bar: совпадение лаймом, ↑ ↓ Enter, Esc очищает, пустой результат с подсказками">
        <SearchBar
          className="max-w-md"
          items={TOPICS}
          label="Mavzu qidirish"
          placeholder="Mavzu yoki savol"
          clearLabel="Tozalash"
          emptyText="Hech narsa topilmadi. Mana bular bor:"
          suggestions={['Logarifm', 'Present', 'Temur']}
          onSelect={(item) => toast.success(item.label)}
        />
      </Specimen>

      <Specimen label="Modal: вырастает из нажатой кнопки, фон размывается, фокус внутри">
        <div className="flex flex-wrap gap-4">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="secondary" size="sm">
                Battleni tark etish
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Battleni tark etasizmi?</DialogTitle>
                <DialogDescription>
                  Shu paytgacha toʻplagan ballaringiz saqlanadi.
                </DialogDescription>
              </DialogHeader>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="ghost">Qolish</Button>
                </DialogClose>
                <DialogClose asChild>
                  <Button variant="destructive">Chiqish</Button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Dialog>
            <DialogTrigger asChild>
              <Button size="sm">Sovgʻani ochish</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>3 kun PRO. Senga</DialogTitle>
                <DialogDescription>Toʻlovsiz, avtomatik yechib olinmaydi.</DialogDescription>
              </DialogHeader>
            </DialogContent>
          </Dialog>
        </div>
      </Specimen>

      <Specimen label="Breadcrumbs: каждый уровень ссылка, длинный путь сворачивается в «…»">
        <div className="flex flex-col gap-4">
          <Breadcrumbs
            label="Yoʻl"
            expandLabel="Butun yoʻlni koʻrsatish"
            items={[
              { label: 'DTM', href: '/practice' },
              { label: 'Matematika', href: '/practice' },
              { label: 'Kvadrat tenglamalar' },
            ]}
          />
          <Breadcrumbs
            label="Yoʻl"
            expandLabel="Butun yoʻlni koʻrsatish"
            items={[
              { label: 'DTM', href: '/practice' },
              { label: 'Matematika', href: '/practice' },
              { label: 'Algebra', href: '/practice' },
              { label: 'Tenglamalar', href: '/practice' },
              { label: 'Kvadrat tenglamalar' },
            ]}
          />
        </div>
      </Specimen>

      <Specimen label="Rating stars: волна при наведении, выбранная подпрыгивает; в админке среднее">
        <div className="flex flex-wrap items-center gap-10">
          <div className="flex flex-col gap-2">
            <span className="text-sm font-semibold">Savol qanchalik foydali?</span>
            <RatingStars
              value={stars}
              onChange={setStars}
              label="Savol qanchalik foydali?"
              starLabel={(count) => `${count} yulduz`}
            />
          </div>
          <RatingStars value={4.3} readOnly label="Oʻrtacha baho 4,3" />
          <RatingStars value={2.6} readOnly size="sm" label="Oʻrtacha baho 2,6" />
        </div>
      </Specimen>
    </Section>
  );
}
