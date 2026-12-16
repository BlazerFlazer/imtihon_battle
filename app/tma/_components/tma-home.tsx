'use client';

import { RotateCw, Send, Smartphone, TriangleAlert } from 'lucide-react';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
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

  useEffect(() => {
    if (status.state !== 'ready') return;
    sessionStorage.setItem(TMA_FLAG_KEY, '1');
    const go = new URLSearchParams(window.location.search).get('go');
    window.location.replace(tmaTarget(status.startParam ?? go));
  }, [status]);

  if (status.state === 'outside-telegram') {
    return (
      <EmptyState
        art={<Smartphone className="size-10" aria-hidden="true" />}
        title="Bu sahifa Telegram ichida ochiladi"
        description="Mini App botimiz orqali ishlaydi. Brauzerda esa saytdan foydalaning."
        action={
          <div className="flex flex-col gap-2 sm:flex-row">
            {miniAppUrl ? (
              <Button asChild leftIcon={<Send />}>
                <a href={miniAppUrl}>Telegramda ochish</a>
              </Button>
            ) : null}
            <Button asChild variant="outline">
              <a href="/login">Saytga kirish</a>
            </Button>
          </div>
        }
      />
    );
  }

  if (status.state === 'error') {
    return (
      <EmptyState
        art={<TriangleAlert className="size-10" aria-hidden="true" />}
        title="Kirib boʻlmadi"
        description={status.message}
        action={
          <Button leftIcon={<RotateCw />} onClick={retry}>
            Qayta urinish
          </Button>
        }
      />
    );
  }

  return (
    <div className="flex flex-col gap-4" aria-busy="true" aria-label="Yuklanmoqda">
      <div className="flex items-center gap-4">
        <Skeleton className="size-16 rounded-full" />
        <div className="flex flex-1 flex-col gap-2">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-4 w-24" />
        </div>
      </div>
      <Skeleton className="h-24 w-full rounded-card" />
      <Skeleton className="h-40 w-full rounded-card" />
    </div>
  );
}
