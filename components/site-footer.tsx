import { Send } from 'lucide-react';
import type { Route } from 'next';
import Link from 'next/link';
import { Brand } from '@/components/brand';
import { AUTHOR_TELEGRAM_URL, AUTHOR_TELEGRAM_USERNAME } from '@/lib/shared/constants';

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-muted/40">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-10 sm:grid-cols-3 sm:px-6">
        <div>
          <Brand />
          <p className="mt-3 max-w-xs text-sm text-muted-foreground">
            DTM va IELTSga tayyorgarlik: mavzuli testlar, xatolar tahlili va jonli battlelar.
          </p>
        </div>
        <nav aria-label="Sayt boʻlimlari" className="text-sm">
          <ul className="flex flex-col gap-2 font-semibold">
            <li>
              <Link href={'/practice' as Route} className="hover:underline">
                Mashq qilish
              </Link>
            </li>
            <li>
              <Link href={'/battle' as Route} className="hover:underline">
                Jonli battle
              </Link>
            </li>
            <li>
              <Link href={'/leaderboard' as Route} className="hover:underline">
                Reyting
              </Link>
            </li>
            <li>
              <Link href={'/pro' as Route} className="hover:underline">
                PRO obuna
              </Link>
            </li>
          </ul>
        </nav>
        <div>
          <h2 className="font-extrabold">Muallif bilan bogʻlanish</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Taklif, savol yoki xato haqida toʻgʻridan-toʻgʻri yozing.
          </p>
          <a
            href={AUTHOR_TELEGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-button bg-[#229ED9] px-4 text-sm font-bold text-white hover:brightness-110 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
          >
            <Send className="size-4" aria-hidden="true" />@{AUTHOR_TELEGRAM_USERNAME}
          </a>
        </div>
      </div>
      <p className="border-t border-border py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Imtihon Battle
      </p>
    </footer>
  );
}
