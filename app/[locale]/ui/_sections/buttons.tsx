'use client';

import { useState } from 'react';
import { ArrowRight, PaperPlane } from '@/components/icons';
import { Button, type ButtonVariant } from '@/components/ui/button';
import { OnBoth, Section, Specimen } from './section';

const rows: { variant: ButtonVariant; label: string; hover: string }[] = [
  { variant: 'primary', label: 'Testni boshlash', hover: 'bg-primary-hover' },
  {
    variant: 'secondary',
    label: 'Telegramda ochish',
    hover: 'bg-[color-mix(in_oklab,currentColor_8%,transparent)]',
  },
  { variant: 'ghost', label: 'Keyinroq', hover: 'decoration-[3px]' },
  {
    variant: 'destructive',
    label: 'Savolni oʻchirish',
    hover: 'bg-[color-mix(in_oklab,var(--error-strong),#000_8%)]',
  },
];

// Static copies of the interactive states, so all of them can be compared at once.
const focus = 'outline-2 outline-offset-2 outline-ring outline-solid';

function StateGrid() {
  return (
    <div className="overflow-x-auto">
      <table className="text-left">
        <thead>
          <tr className="text-sm text-ink-soft">
            {['Обычная', 'Наведение', 'Нажатие', 'Фокус', 'Загрузка', 'Недоступна'].map((head) => (
              <th key={head} className="pr-6 pb-4 font-semibold whitespace-nowrap">
                {head}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ variant, label, hover }) => (
            <tr key={variant}>
              <td className="pr-6 pb-4">
                <Button variant={variant}>{label}</Button>
              </td>
              <td className="pr-6 pb-4">
                <Button variant={variant} className={hover}>
                  {label}
                </Button>
              </td>
              <td className="pr-6 pb-4">
                <Button variant={variant} className={`${hover} scale-[0.98]`}>
                  {label}
                </Button>
              </td>
              <td className="pr-6 pb-4">
                <Button variant={variant} className={focus}>
                  {label}
                </Button>
              </td>
              <td className="pr-6 pb-4">
                <Button variant={variant} loading>
                  {label}
                </Button>
              </td>
              <td className="pr-6 pb-4">
                <Button variant={variant} disabled>
                  {label}
                </Button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function ButtonsSection() {
  const [pending, setPending] = useState(false);

  return (
    <Section
      id="buttons"
      title="Кнопки"
      description="Прямоугольник, углы 4 px, капс узким шрифтом. Наведение темнит заливку на 8 %, нажатие сжимает до 0.98, фокус с клавиатуры даёт рамку 2 px со смещением 2 px. При загрузке ширина не меняется. Без теней, свечения и градиентов. Подпись говорит, что произойдёт."
    >
      <Specimen label="Все состояния на белом и на лесном экране. На белом у лайма рамка 2 px: без неё он сливается с фоном">
        <OnBoth stack>
          <StateGrid />
        </OnBoth>
      </Specimen>

      <Specimen label="Размеры: 40 px второстепенная (зона касания 44), 48 px основная, 64 px только для проектора и hero">
        <div className="flex flex-wrap items-center gap-4">
          <Button size="sm" variant="secondary">
            Kod bilan kirish
          </Button>
          <Button>Battle yaratish</Button>
          <Button size="lg">PRO olish: 35 000 soʻm</Button>
          <Button size="xl">Javobni tekshirish</Button>
        </div>
      </Specimen>

      <Specimen label="Иконка только там, где без неё хуже. Стрелка только у ссылки на другую страницу">
        <div className="flex flex-wrap items-center gap-4">
          <Button variant="secondary" leftIcon={<PaperPlane />}>
            Telegramda ochish
          </Button>
          <Button asChild variant="ghost" rightIcon={<ArrowRight />}>
            <a href="#tables">Reytingni koʻrish</a>
          </Button>
        </div>
      </Specimen>

      <Specimen label="Живая загрузка: нажмите">
        <div>
          <Button
            loading={pending}
            onClick={() => {
              setPending(true);
              window.setTimeout(() => setPending(false), 1600);
            }}
          >
            Javobni tekshirish
          </Button>
        </div>
      </Specimen>
    </Section>
  );
}
