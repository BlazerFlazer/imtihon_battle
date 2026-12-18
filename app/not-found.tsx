import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { Brand } from '@/components/brand';
import { Button } from '@/components/ui/button';

/** A forest screen with the code set huge in lime: the one loud thing, then a way back. */
export default function NotFound() {
  const t = useTranslations('common');
  return (
    <main
      id="main"
      tabIndex={-1}
      className="dark flex min-h-dvh flex-col bg-background px-4 py-6 text-foreground sm:px-6 lg:px-12"
    >
      <div className="mx-auto w-full max-w-7xl">
        <Link
          href="/"
          className="inline-block rounded-xs focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring focus-visible:outline-solid"
        >
          <Brand />
        </Link>
      </div>
      <div className="mx-auto my-auto w-full max-w-7xl py-12">
        <p aria-hidden="true" className="title text-[9rem] leading-none text-lime sm:text-7xl">
          404
        </p>
        <h1 className="mt-6 title text-[2.5rem] text-balance sm:text-4xl">{t('notFound.title')}</h1>
        <p className="mt-4 max-w-prose text-lg text-ink-soft">{t('notFound.text')}</p>
        <Button asChild className="mt-8">
          <Link href="/">{t('toHome')}</Link>
        </Button>
      </div>
    </main>
  );
}
