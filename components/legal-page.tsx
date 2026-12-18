import { getLocale, getTranslations } from 'next-intl/server';
import { Fragment, type ReactNode } from 'react';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import {
  AUTHOR_TELEGRAM_URL,
  AUTHOR_TELEGRAM_USERNAME,
  FREE_DAILY_QUESTION_LIMIT,
  type Locale,
} from '@/lib/shared/constants';
import { formatDay } from '@/lib/shared/format';

/** The day the texts were last changed: bump it together with messages/<locale>.json → legal. */
export const LEGAL_UPDATED = '2026-12-18';

type Kind = 'privacy' | 'terms';
type Sections = Record<string, { title: string; body: string }>;

const handle = `@${AUTHOR_TELEGRAM_USERNAME}`;

/** The author's handle becomes a link wherever it appears in a sentence. */
function withContact(text: string): ReactNode {
  return text.split(handle).map((part, index) => (
    <Fragment key={index}>
      {index > 0 ? (
        <a
          href={AUTHOR_TELEGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="link-ink font-semibold"
        >
          {handle}
        </a>
      ) : null}
      {part}
    </Fragment>
  ));
}

/** Paragraphs are separated by a blank line; a run of "- " lines is a list. */
function Body({ text }: { text: string }) {
  return text.split('\n\n').map((block, index) => {
    const lines = block.split('\n');
    const items = lines.filter((line) => line.startsWith('- '));
    const lead = lines.filter((line) => !line.startsWith('- '));
    return (
      <Fragment key={index}>
        {lead.length > 0 ? <p className="mt-4">{withContact(lead.join(' '))}</p> : null}
        {items.length > 0 ? (
          <ul className="mt-4 flex flex-col gap-3 border-l-2 border-border pl-4">
            {items.map((item) => (
              <li key={item}>{withContact(item.slice(2))}</li>
            ))}
          </ul>
        ) : null}
      </Fragment>
    );
  });
}

/**
 * Privacy policy and terms of use: a contents column on the left that stays in view, the text
 * on the right in ruled sections, at a line length meant for reading.
 */
export async function LegalPage({ kind }: { kind: Kind }) {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations('legal');
  // A whole branch of messages, which the typed keys do not cover.
  const sections = (t.raw as (key: string) => unknown)(`${kind}.sections`) as Sections;
  const updated = formatDay(new Date(`${LEGAL_UPDATED}T12:00:00+05:00`), locale);

  return (
    <div className="light flex min-h-dvh flex-col bg-background text-foreground">
      <SiteHeader />
      <main
        id="main"
        tabIndex={-1}
        className="mx-auto grid-12 w-full max-w-7xl flex-1 gap-y-8 px-4 pt-8 pb-16 sm:px-6 sm:pt-12 lg:px-12 lg:pb-24"
      >
        <header className="col-span-12 lg:col-span-9 lg:col-start-4">
          <h1 className="title text-[2.5rem] text-balance sm:text-4xl">{t(`${kind}.title`)}</h1>
          <p className="mt-4 data text-sm text-ink-soft">{t('updated', { date: updated })}</p>
          <p className="mt-6 max-w-prose text-lg text-pretty">{withContact(t(`${kind}.intro`))}</p>
        </header>

        <nav
          aria-label={t('contents')}
          className="col-span-12 lg:col-span-3 lg:row-start-1 lg:row-end-3"
        >
          <div className="lg:sticky lg:top-24">
            <p className="text-sm font-semibold text-ink-soft">{t('contents')}</p>
            <ol className="mt-2 flex flex-col border-t border-border">
              {Object.entries(sections).map(([id, section]) => (
                <li key={id} className="border-b border-border">
                  <a
                    href={`#${id}`}
                    className="flex min-h-11 items-center py-2 text-sm font-semibold hover:underline hover:underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
                  >
                    {section.title}
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </nav>

        <article className="col-span-12 max-w-prose text-base leading-relaxed text-pretty lg:col-span-7 lg:col-start-4">
          {Object.entries(sections).map(([id, section]) => (
            <section
              key={id}
              id={id}
              aria-labelledby={`${id}-title`}
              className="mt-12 scroll-mt-24 border-t-2 border-border-strong pt-4 first:mt-0"
            >
              <h2 id={`${id}-title`} className="title text-2xl">
                {section.title}
              </h2>
              <Body text={section.body.replaceAll('{limit}', String(FREE_DAILY_QUESTION_LIMIT))} />
            </section>
          ))}
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}
