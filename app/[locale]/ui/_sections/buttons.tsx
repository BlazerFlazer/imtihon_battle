'use client';

import { ArrowRight, Crown, Play, Plus, Send, Trash2, Zap } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { useState, type ReactNode } from 'react';
import { Button, type ButtonSize, type ButtonVariant } from '@/components/ui/button';
import { toast } from '@/components/ui/toaster';
import { Section, Specimen } from './section';

const variants: { variant: ButtonVariant; label: string }[] = [
  { variant: 'primary', label: 'Boshlash' },
  { variant: 'secondary', label: 'Mavzular' },
  { variant: 'marker', label: 'Yangi!' },
  { variant: 'outline', label: 'Keyinroq' },
  { variant: 'ghost', label: 'Bekor qilish' },
  { variant: 'destructive', label: 'Oʻchirish' },
  { variant: 'success', label: 'Tasdiqlash' },
  { variant: 'pro', label: 'PRO olish' },
];

const sizes: ButtonSize[] = ['sm', 'md', 'lg', 'xl'];

function useFakeRequest(durationMs = 1600) {
  const [pending, setPending] = useState(false);
  const run = (onDone: () => void) => {
    setPending(true);
    window.setTimeout(() => {
      setPending(false);
      onDone();
    }, durationMs);
  };
  return { pending, run };
}

export function ButtonsSection() {
  const save = useFakeRequest();
  const submit = useFakeRequest(2200);

  return (
    <Section
      id="buttons"
      title="Кнопки"
      description="Как наклейки: чернильный контур 2 px и жёсткая тень без размытия. При наведении кнопка приподнимается (тень 6 px), при нажатии ложится на стол. У ghost при наведении дорисовывается рукописное подчёркивание. Все заливки с зерном. В Mini App нажатие даёт лёгкий haptic."
    >
      <div className="flex flex-col gap-10 rounded-card border border-border bg-card p-6 shadow-md sm:p-8">
        <Specimen label="Варианты, размер md">
          <div className="flex flex-wrap items-center gap-3">
            {variants.map(({ variant, label }) => (
              <Button key={variant} variant={variant}>
                {label}
              </Button>
            ))}
          </div>
        </Specimen>

        <Specimen label="Размеры: sm 40 px (зона нажатия 44), md 48, lg 56, xl 64, icon 48">
          <div className="flex flex-col gap-4">
            {(['primary', 'secondary', 'pro'] as const).map((variant) => (
              <div key={variant} className="flex flex-wrap items-center gap-3">
                {sizes.map((size) => (
                  <Button key={size} variant={variant} size={size}>
                    {size.toUpperCase()}
                  </Button>
                ))}
                <Button variant={variant} size="icon" aria-label="Qoʻshish">
                  <Plus />
                </Button>
              </div>
            ))}
          </div>
        </Specimen>

        <Specimen label="Состояния">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            <StateCell caption="Загрузка: ширина не меняется">
              <Button loading>Saqlash</Button>
              <Button variant="outline" loading>
                Saqlash
              </Button>
              <Button variant="pro" loading>
                PRO olish
              </Button>
            </StateCell>
            <StateCell caption="Недоступна: без hover, cursor-not-allowed">
              <Button disabled>Boshlash</Button>
              <Button variant="secondary" disabled>
                Mavzular
              </Button>
              <Button variant="success" disabled>
                Tasdiqlash
              </Button>
            </StateCell>
            <StateCell caption="Иконки слева и справа">
              <Button leftIcon={<Play />}>Testni boshlash</Button>
              <Button variant="outline" rightIcon={<ArrowRight />}>
                Davom etish
              </Button>
            </StateCell>
            <StateCell caption="Иконочные кнопки (aria-label обязателен)">
              <Button size="icon" aria-label="Battle yaratish">
                <Zap />
              </Button>
              <Button size="icon" variant="secondary" aria-label="Yuborish">
                <Send />
              </Button>
              <Button size="icon" variant="ghost" aria-label="Oʻchirish">
                <Trash2 />
              </Button>
            </StateCell>
            <StateCell caption="Ссылка с видом кнопки (asChild)">
              <Button asChild variant="secondary">
                <Link href="/">
                  Bosh sahifa
                  <ArrowRight />
                </Link>
              </Button>
            </StateCell>
            <StateCell caption="Попробуйте: нажмите и дождитесь ответа">
              <Button
                loading={save.pending}
                onClick={() => save.run(() => toast.success('Saqlandi'))}
              >
                Saqlash
              </Button>
              <Button
                variant="destructive"
                leftIcon={<Trash2 />}
                loading={submit.pending}
                onClick={() => submit.run(() => toast.error('Savol oʻchirildi'))}
              >
                Oʻchirish
              </Button>
            </StateCell>
          </div>
        </Specimen>

        <Specimen label="На всю ширину, размер xl для главных CTA">
          <div className="flex max-w-md flex-col gap-4">
            <Button size="xl" fullWidth>
              Bepul boshlash
            </Button>
            <Button size="xl" variant="pro" fullWidth leftIcon={<Crown />}>
              PRO bilan ochish
            </Button>
          </div>
        </Specimen>
      </div>
    </Section>
  );
}

function StateCell({ caption, children }: { caption: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-3">
      <span className="text-sm text-muted-foreground">{caption}</span>
      <div className="flex flex-wrap items-center gap-3">{children}</div>
    </div>
  );
}
