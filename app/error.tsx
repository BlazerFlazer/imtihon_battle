'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { AUTHOR_TELEGRAM_URL, AUTHOR_TELEGRAM_USERNAME } from '@/lib/shared/constants';

/** Shown when a page throws: what happened, a retry, a way home and who to tell. */
export default function RouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const t = useTranslations('common');
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main
      id="main"
      tabIndex={-1}
      className="mx-auto flex min-h-[70dvh] w-full max-w-7xl flex-col justify-center px-4 py-12 sm:px-6 lg:px-12"
    >
      <h1 className="title text-[2.5rem] text-balance sm:text-4xl">{t('error.title')}</h1>
      <p className="mt-4 max-w-prose text-lg text-ink-soft">{t('error.text')}</p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button onClick={reset}>{t('retry')}</Button>
        <Button asChild variant="secondary">
          <Link href="/">{t('toHome')}</Link>
        </Button>
      </div>
      <p className="mt-8 max-w-prose border-t border-border pt-4 text-sm text-ink-soft">
        {t('error.report')}{' '}
        <a
          href={AUTHOR_TELEGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="link-ink font-semibold"
        >
          @{AUTHOR_TELEGRAM_USERNAME}
        </a>
        {error.digest ? (
          <>
            . {t('error.code')}: <span className="data text-xs">{error.digest}</span>
          </>
        ) : null}
      </p>
    </main>
  );
}
