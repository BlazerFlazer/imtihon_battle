import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Link } from '@/i18n/navigation';
import { getCurrentUser } from '@/lib/auth/session';
import { AnswersSection } from './_sections/answers';
import { ButtonsSection } from './_sections/buttons';
import { DataSection } from './_sections/data';
import { FeedbackSection } from './_sections/feedback';
import { FormsSection } from './_sections/forms';
import { GesturesSection } from './_sections/gestures';
import { PaletteSection } from './_sections/palette';
import { TypeSection } from './_sections/type';

export const metadata: Metadata = {
  title: 'UI-kit',
  robots: { index: false, follow: false },
};

const nav = [
  { id: 'palette', label: 'Цвет' },
  { id: 'type', label: 'Шрифты и сетка' },
  { id: 'buttons', label: 'Кнопки' },
  { id: 'forms', label: 'Поля и вкладки' },
  { id: 'tables', label: 'Таблицы и цифры' },
  { id: 'answers', label: 'Варианты ответа' },
  { id: 'feedback', label: 'Метки и окна' },
  { id: 'gestures', label: 'Жесты и выбор' },
] as const;

/**
 * The design system on one page: every component in every state, on white and on forest.
 * An internal tool, so in Russian only. Admins only (or local dev), like /motion.
 */
export default async function UiKitPage() {
  if (process.env.NODE_ENV !== 'development') {
    const user = await getCurrentUser();
    if (user?.role !== 'ADMIN') notFound();
  }

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-40 border-b border-border bg-background">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" className="link-ink title text-2xl no-underline">
            Imtihon Battle
          </Link>
          <span className="data text-sm text-ink-soft">UI-kit</span>
        </div>
      </header>

      <div className="mx-auto grid-12 max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
        <aside className="hidden lg:col-span-3 lg:block">
          <nav
            aria-label="Разделы UI-kit"
            className="sticky top-24 flex flex-col border-t border-border"
          >
            {nav.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="border-b border-border py-2 text-sm font-semibold text-ink-soft transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </aside>

        <main id="main" tabIndex={-1} className="col-span-12 min-w-0 lg:col-span-9">
          <div className="mb-16">
            <h1 className="title text-5xl sm:text-6xl">Neo-Swiss Arena</h1>
            <p className="mt-6 max-w-prose text-lg text-ink-soft">
              Компоненты сайта и Mini App во всех состояниях. Белые экраны для учёбы, лесные для
              лендинга и батла. Токены лежат в app/globals.css.
            </p>
          </div>

          <nav
            aria-label="Разделы UI-kit"
            className="-mx-4 mb-12 scrollbar-none flex gap-6 overflow-x-auto border-b border-border px-4 lg:hidden"
          >
            {nav.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="inline-flex h-11 shrink-0 items-center text-sm font-semibold text-ink-soft focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-solid"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <div className="flex flex-col gap-24">
            <PaletteSection />
            <TypeSection />
            <ButtonsSection />
            <FormsSection />
            <DataSection />
            <AnswersSection />
            <FeedbackSection />
            <GesturesSection />
          </div>
        </main>
      </div>
    </div>
  );
}
