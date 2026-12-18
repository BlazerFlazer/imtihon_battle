import { Send } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { Brand } from '@/components/brand';
import { Button } from '@/components/ui/button';
import { WebOnly } from '@/lib/tma/mini-app';
import { AUTHOR_TELEGRAM_URL, AUTHOR_TELEGRAM_USERNAME } from '@/lib/shared/constants';

// Ghost-style links: the handwritten underline draws in on hover.
const linkClass =
  'inline-flex min-h-11 items-center bg-hand-underline bg-[length:0%_6px] bg-[position:0_calc(100%-8px)] bg-no-repeat transition-[background-size] duration-200 hover:bg-[length:100%_6px] focus-visible:outline-3 focus-visible:outline-ring focus-visible:outline-solid sm:min-h-0';

export function SiteFooter() {
  const t = useTranslations('common');
  return (
    // Contour lines: the one place this texture is used.
    <footer className="border-t-2 border-border-strong bg-paper-2 bg-contour">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-10 sm:grid-cols-3 sm:px-6">
        <div>
          <Brand />
          <p className="mt-3 max-w-xs text-sm text-muted-foreground">{t('footer.tagline')}</p>
        </div>
        <nav aria-label={t('footer.sections')} className="text-sm">
          <ul className="flex flex-col gap-1 font-semibold sm:gap-2">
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
        <div>
          <h2 className="text-base">{t('footer.contactTitle')}</h2>
          <p className="mt-1 text-sm text-muted-foreground">{t('footer.contactText')}</p>
          <Button asChild size="sm" className="mt-3" leftIcon={<Send />}>
            <a href={AUTHOR_TELEGRAM_URL} target="_blank" rel="noopener noreferrer">
              @{AUTHOR_TELEGRAM_USERNAME}
            </a>
          </Button>
        </div>
      </div>
      <p className="border-t border-border py-4 text-center text-xs text-muted-foreground tabular-nums">
        © {new Date().getFullYear()} Imtihon Battle
      </p>
    </footer>
  );
}
