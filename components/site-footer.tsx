import { Send } from 'lucide-react';
import type { Route } from 'next';
import Link from 'next/link';
import { Brand } from '@/components/brand';
import { Button } from '@/components/ui/button';
import { AUTHOR_TELEGRAM_URL, AUTHOR_TELEGRAM_USERNAME } from '@/lib/shared/constants';

// Ghost-style links: the handwritten underline draws in on hover.
const linkClass =
  'inline-flex min-h-11 items-center bg-hand-underline bg-[length:0%_6px] bg-[position:0_calc(100%-8px)] bg-no-repeat transition-[background-size] duration-200 hover:bg-[length:100%_6px] focus-visible:outline-3 focus-visible:outline-ring focus-visible:outline-solid sm:min-h-0';

export function SiteFooter() {
  return (
    // Contour lines: the one place this texture is used.
    <footer className="border-t-2 border-border-strong bg-paper-2 bg-contour">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-10 sm:grid-cols-3 sm:px-6">
        <div>
          <Brand />
          <p className="mt-3 max-w-xs text-sm text-muted-foreground">
            DTM va IELTSga tayyorgarlik: mavzuli testlar, xatolar tahlili va jonli battlelar.
          </p>
        </div>
        <nav aria-label="Sayt boʻlimlari" className="text-sm">
          <ul className="flex flex-col gap-1 font-semibold sm:gap-2">
            <li>
              <Link href={'/practice' as Route} className={linkClass}>
                Mashq qilish
              </Link>
            </li>
            <li>
              <Link href={'/battle' as Route} className={linkClass}>
                Jonli battle
              </Link>
            </li>
            <li>
              <Link href={'/leaderboard' as Route} className={linkClass}>
                Reyting
              </Link>
            </li>
            <li>
              <Link href={'/pro' as Route} className={linkClass}>
                PRO obuna
              </Link>
            </li>
          </ul>
        </nav>
        <div>
          <h2 className="text-base">Muallif bilan bogʻlanish</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Taklif, savol yoki xato haqida toʻgʻridan-toʻgʻri yozing.
          </p>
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
