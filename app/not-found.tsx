import { House } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { Brand } from '@/components/brand';
import { RunawaySheet } from '@/components/ink/illustrations';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  const t = useTranslations('common');
  return (
    <main className="flex min-h-dvh flex-col bg-grid px-4 py-6">
      <Link
        href="/"
        className="w-fit rounded-field focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-ring focus-visible:outline-solid"
      >
        <Brand />
      </Link>
      <div className="mx-auto my-auto grid w-full max-w-3xl items-center gap-6 py-10 sm:grid-cols-[1fr_15rem] sm:gap-10">
        <div className="order-2 sm:order-1">
          <p className="font-hand text-[1.75rem] leading-tight text-error-ink">
            {t('notFound.note')}
          </p>
          <h1 className="mt-2 font-display text-[1.75rem] leading-tight sm:text-[2.25rem]">
            {t('notFound.title')}
          </h1>
          <p className="mt-3 max-w-prose text-base text-ink-soft">
            {t('notFound.text')}
          </p>
          <Button asChild className="mt-6">
            <Link href="/">
              <House />
              {t('toHome')}
            </Link>
          </Button>
        </div>
        <RunawaySheet className="order-1 mx-auto w-52 sm:order-2 sm:w-full" />
      </div>
    </main>
  );
}
