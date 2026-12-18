import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { Brand } from '@/components/brand';
import { WebOnly } from '@/lib/tma/mini-app';
import { AUTHOR_TELEGRAM_URL, AUTHOR_TELEGRAM_USERNAME } from '@/lib/shared/constants';

const linkClass =
  'inline-flex min-h-11 items-center link-ink font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid sm:min-h-8';

/** A rule, three columns on the grid, the year. Takes the colours of the screen it closes. */
export function SiteFooter() {
  const t = useTranslations('common');
  return (
    <footer className="border-t-2 border-border-strong bg-background text-foreground">
      {/* Inside Telegram the footer shrinks to its last line: legal links and the contact. */}
      <div className="mx-auto grid-12 max-w-7xl gap-y-8 px-4 py-12 sm:px-6 tma:hidden">
        <div className="col-span-12 md:col-span-5">
          <Brand />
          <p className="mt-4 max-w-sm text-sm text-ink-soft">{t('footer.tagline')}</p>
        </div>
        <nav aria-label={t('footer.sections')} className="col-span-6 text-sm md:col-span-3">
          <ul className="flex flex-col">
            <li>
              <Link href={'/practice'} className={linkClass}>
                {t('nav.practice')}
              </Link>
            </li>
            <li>
              <Link href={'/battle'} className={linkClass}>
                {t('nav.battle')}
              </Link>
            </li>
            <li>
              <Link href={'/leaderboard'} className={linkClass}>
                {t('nav.leaderboard')}
              </Link>
            </li>
            <WebOnly>
              <li>
                <Link href={'/pro'} className={linkClass}>
                  {t('nav.pro')}
                </Link>
              </li>
            </WebOnly>
          </ul>
        </nav>
        <div className="col-span-6 text-sm md:col-span-4">
          <h2 className="font-sans text-sm font-semibold">{t('footer.contactTitle')}</h2>
          <p className="mt-2 text-ink-soft">{t('footer.contactText')}</p>
          <a
            href={AUTHOR_TELEGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={`${linkClass} mt-2 data`}
          >
            @{AUTHOR_TELEGRAM_USERNAME}
          </a>
        </div>
      </div>
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-border px-4 py-4 sm:px-6 tma:border-t-0">
        <p className="data text-xs text-ink-soft">© {new Date().getFullYear()} Imtihon Battle</p>
        <ul className="flex flex-wrap gap-x-6 text-sm">
          <li className="hidden tma:list-item">
            <a
              href={AUTHOR_TELEGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className={linkClass}
            >
              @{AUTHOR_TELEGRAM_USERNAME}
            </a>
          </li>
          <li>
            <Link href={'/privacy'} className={linkClass}>
              {t('footer.privacy')}
            </Link>
          </li>
          <li>
            <Link href={'/terms'} className={linkClass}>
              {t('footer.terms')}
            </Link>
          </li>
        </ul>
      </div>
    </footer>
  );
}
