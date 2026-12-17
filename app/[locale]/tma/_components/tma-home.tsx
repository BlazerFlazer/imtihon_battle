'use client';

import { RotateCw, Send, Smartphone, TriangleAlert } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { getPathname, Link } from '@/i18n/navigation';
import { TMA_FLAG_KEY } from '@/lib/tma/flag';
import { useTmaSession } from '@/lib/tma/session';

/** Where a launch parameter (bot deep link, startapp) should take the user. */
export function tmaTarget(param: string | null): string {
  if (!param) return '/dashboard';
  const room = /^room_(\d{6})$/.exec(param);
  if (room) return `/battle/${room[1]}`;
  const friend = /^friend_([a-z0-9]{8})$/i.exec(param);
  if (friend) return `/invite/${friend[1]?.toLowerCase()}`;
  const pages: Record<string, string> = {
    pro: '/pro',
    battle: '/battle',
    leaderboard: '/leaderboard',
    practice: '/practice',
    profile: '/profile',
  };
  return pages[param] ?? '/dashboard';
}

/**
 * Mini App entry: verifies initData on the server (which also starts a website session), then
 * hands over to the regular pages, which adapt to Telegram via the TelegramBridge.
 */
export function TmaHome({ miniAppUrl }: { miniAppUrl: string | null }) {
  const { status, retry } = useTmaSession();
  const t = useTranslations('tma');

  useEffect(() => {
    if (status.state !== 'ready') return;
    sessionStorage.setItem(TMA_FLAG_KEY, '1');
    const go = new URLSearchParams(window.location.search).get('go');
    // The Mini App speaks the user's saved language (guessed from Telegram, changed in the switcher).
    window.location.replace(
      getPathname({ href: tmaTarget(status.startParam ?? go), locale: status.user.language }),
    );
  }, [status]);

  if (status.state === 'outside-telegram') {
    return (
      <Sheet
        stamp={<Smartphone className="size-7" aria-hidden="true" />}
        title={t('outsideTitle')}
        note={t('outsideNote')}
      >
        <p className="text-base text-ink-soft">{t('outsideText')}</p>
        <div className="mt-6 flex flex-col gap-3">
          {miniAppUrl ? (
            <Button asChild leftIcon={<Send />} fullWidth>
              <a href={miniAppUrl}>{t('openTelegram')}</a>
            </Button>
          ) : null}
          <Button asChild variant="secondary" fullWidth>
            <Link href="/login">{t('toSite')}</Link>
          </Button>
        </div>
      </Sheet>
    );
  }

  if (status.state === 'error') {
    return (
      <Sheet
        stamp={<TriangleAlert className="size-7 text-error-ink" aria-hidden="true" />}
        title={t('errorTitle')}
      >
        <p className="rounded-field border-l-4 border-check bg-error-soft/40 px-4 py-3 text-base text-error-ink">
          {status.message}
        </p>
        <Button className="mt-6" fullWidth leftIcon={<RotateCw />} onClick={retry}>
          {t('retry')}
        </Button>
      </Sheet>
    );
  }

  return (
    <div
      className="relative overflow-hidden rounded-card border-2 border-edge bg-card bg-ruled p-6 shadow-(--elev-sticker)"
      aria-busy="true"
      aria-label={t('loading')}
    >
      <p className="font-hand text-2xl leading-none text-primary-ink">{t('signingIn')}</p>
      <div className="mt-6 flex items-center gap-4">
        <Skeleton className="size-14 rounded-full" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-4 w-24" />
        </div>
      </div>
      <Skeleton className="mt-6 h-20 w-full rounded-card" />
    </div>
  );
}

/** One exam sheet with a rubber stamp in the corner: the Mini App's entry and error screens. */
function Sheet({
  stamp,
  title,
  note,
  children,
}: {
  stamp: ReactNode;
  title: string;
  note?: string;
  children: ReactNode;
}) {
  return (
    <section className="relative rounded-card border-2 border-edge bg-card p-6 shadow-(--elev-sticker)">
      <span
        aria-hidden="true"
        className="absolute -top-5 right-5 grid size-14 rotate-6 place-items-center rounded-full border-2 border-edge bg-paper-2"
      >
        <span className="absolute inset-1 rounded-full bg-halftone text-primary/35" />
        <span className="relative">{stamp}</span>
      </span>
      <h1 className="max-w-[16ch] font-display text-[1.6rem] leading-tight">{title}</h1>
      {note ? (
        <p className="mt-2 font-hand text-xl leading-tight text-primary-ink">{note}</p>
      ) : null}
      <div className="mt-4">{children}</div>
    </section>
  );
}
