import type { Metadata } from 'next';
import { Link } from '@/i18n/navigation';
import { Brand } from '@/components/brand';
import { ThemeToggle } from '@/components/theme-toggle';
import { AnswersSection } from './_sections/answers';
import { ButtonsSection } from './_sections/buttons';
import { CardsSection } from './_sections/cards';
import { ColorsSection } from './_sections/colors';
import { FeedbackSection } from './_sections/feedback';
import { FormsSection } from './_sections/forms';
import { ThreeSection } from './_sections/three';
import { TypographySection } from './_sections/typography';

export const metadata: Metadata = {
  title: 'UI-kit',
  robots: { index: false, follow: false },
};

const nav = [
  { id: 'buttons', label: 'Кнопки' },
  { id: 'answers', label: 'Варианты ответа' },
  { id: 'cards', label: 'Карточки' },
  { id: 'forms', label: 'Поля и вкладки' },
  { id: 'feedback', label: 'Загрузка и диалоги' },
  { id: 'three', label: '3D' },
  { id: 'colors', label: 'Цвета' },
  { id: 'type', label: 'Типографика' },
] as const;

export default function UiKitPage() {
  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link
            href="/"
            className="rounded-field outline-none focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-ring focus-visible:outline-solid"
          >
            <Brand />
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl gap-10 px-4 py-10 sm:px-6 lg:py-14">
        <aside className="hidden w-52 shrink-0 lg:block">
          <nav aria-label="Разделы UI-kit" className="sticky top-28 flex flex-col gap-1">
            {nav.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="rounded-field px-3 py-2.5 text-sm font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-3 focus-visible:outline-ring focus-visible:outline-solid"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </aside>

        <main className="min-w-0 flex-1">
          <div className="mb-12 max-w-2xl">
            <h1 className="text-2xl font-extrabold sm:text-3xl">UI-kit</h1>
            <p className="mt-3 text-base text-muted-foreground sm:text-lg">
              Компоненты, из которых собираются сайт и Mini App. Переключите тему справа сверху —
              все токены меняются вместе.
            </p>
          </div>

          <nav
            aria-label="Разделы UI-kit"
            className="-mx-4 mb-10 scrollbar-none flex gap-2 overflow-x-auto px-4 lg:hidden"
          >
            {nav.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="inline-flex h-11 shrink-0 items-center rounded-full bg-muted px-4 text-sm font-semibold text-muted-foreground focus-visible:outline-3 focus-visible:outline-ring focus-visible:outline-solid"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex flex-col gap-16">
            <ButtonsSection />
            <AnswersSection />
            <CardsSection />
            <FormsSection />
            <FeedbackSection />
            <ThreeSection />
            <ColorsSection />
            <TypographySection />
          </div>
        </main>
      </div>
    </div>
  );
}
