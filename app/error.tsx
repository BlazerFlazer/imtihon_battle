'use client';

import { House, RotateCw } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { useEffect } from 'react';
import { InkBlotSheet } from '@/components/ink/illustrations';
import { Button } from '@/components/ui/button';
import { AUTHOR_TELEGRAM_URL, AUTHOR_TELEGRAM_USERNAME } from '@/lib/shared/constants';

/** Shown when a page throws: a spilled-ink sheet, a retry and a way home. */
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
    <main className="mx-auto grid min-h-[70dvh] w-full max-w-3xl items-center gap-6 px-4 py-10 sm:grid-cols-[1fr_14rem] sm:gap-10">
      <div className="order-2 sm:order-1">
        <p className="font-hand text-[1.75rem] leading-tight text-primary-ink">
          {t('error.note')}
        </p>
        <h1 className="mt-2 font-display text-[1.75rem] leading-tight">{t('error.title')}</h1>
        <p className="mt-3 max-w-prose text-base text-ink-soft">
          {t('error.text')}
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Button leftIcon={<RotateCw />} onClick={reset}>
            {t('retry')}
          </Button>
          <Button asChild variant="secondary">
            <Link href="/">
              <House />
              {t('toHome')}
            </Link>
          </Button>
        </div>
        <p className="mt-6 text-sm text-ink-soft">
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
              {' '}
              · {t('error.code')} <span className="font-mono text-xs">{error.digest}</span>
            </>
          ) : null}
        </p>
      </div>
      <InkBlotSheet className="order-1 mx-auto w-48 sm:order-2 sm:w-full" />
    </main>
  );
}
