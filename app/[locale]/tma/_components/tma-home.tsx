'use client';

import { useTranslations } from 'next-intl';
import { useEffect, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { getPathname, Link } from '@/i18n/navigation';
import { TMA_FLAG_KEY } from '@/lib/tma/flag';
import { useTmaSession } from '@/lib/tma/session';
import { applyTelegramTheme, isDarkBackground } from '@/lib/tma/theme';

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

  // The entry screen already wears the Telegram theme, so the first page does not flash.
  useEffect(() => {
    void import('@telegram-apps/sdk-react').then((module) => {
      try {
        const background = module.retrieveLaunchParams().tgWebAppThemeParams?.bg_color;
        applyTelegramTheme(isDarkBackground(background), background);
      } catch {
        // Opened outside Telegram: the screen stays white.
      }
    });
  }, []);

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
      <Screen title={t('outsideTitle')} text={t('outsideText')}>
        {miniAppUrl ? (
          <Button asChild fullWidth>
            <a href={miniAppUrl}>{t('openTelegram')}</a>
          </Button>
        ) : null}
        <Button asChild variant="secondary" fullWidth>
          <Link href="/login">{t('toSite')}</Link>
        </Button>
      </Screen>
    );
  }

  if (status.state === 'error') {
    return (
      <Screen title={t('errorTitle')}>
        <p role="alert" className="rounded-xs border-2 border-error-ink p-4 text-base">
          {status.message}
        </p>
        <Button fullWidth onClick={retry}>
          {t('retry')}
        </Button>
      </Screen>
    );
  }

  return (
    <section
      aria-busy="true"
      aria-label={t('loading')}
      className="border-t-2 border-border-strong pt-4"
    >
      <p role="status" className="title text-2xl">
        {t('signingIn')}
      </p>
      <div className="mt-6 flex items-center gap-4">
        <Skeleton className="size-12 rounded-full" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-4 w-24" />
        </div>
      </div>
      <Skeleton className="mt-6 h-20 w-full" />
    </section>
  );
}

/** The entry and error screens: a ruled heading, a line of text, the actions stacked. */
function Screen({ title, text, children }: { title: string; text?: string; children: ReactNode }) {
  return (
    <section className="border-t-2 border-border-strong pt-4">
      <h1 className="title text-[2.5rem] text-balance">{title}</h1>
      {text ? <p className="mt-4 text-lg text-ink-soft">{text}</p> : null}
      <div className="mt-8 flex flex-col gap-3">{children}</div>
    </section>
  );
}
