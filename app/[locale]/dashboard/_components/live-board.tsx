'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { AnimatedNumber } from '@/components/ui/animated-number';
import { useApiFetch } from '@/lib/client/api-context';
import { ONLINE_MIN_SHOWN } from '@/lib/shared/constants';
import type { LiveNumbers } from '@/lib/shared/habits';
import { cn } from '@/lib/utils';

const REFRESH_MS = 60_000;

/** Ticks down a duration as stadium-board cells: days, then HH MM SS. */
function split(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(total / 86_400),
    hours: Math.floor((total % 86_400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

const pad = (value: number) => String(value).padStart(2, '0');

/**
 * Real numbers only, refreshed every minute: people online now (shown from two, since alone it
 * would only count you), people who played a battle today (hidden at zero), and the time left
 * in the weekly ranking. The last hour of the week turns the board fuchsia.
 */
export function LiveBoard({
  initial,
  weekEndsAt,
  serverNow,
}: {
  initial: LiveNumbers;
  weekEndsAt: string;
  serverNow: string;
}) {
  const t = useTranslations('dashboard');
  const api = useApiFetch();
  const [live, setLive] = useState(initial);
  // Server and browser clocks can differ; count from the server's "now".
  const [offset] = useState(() => Date.parse(serverNow) - Date.now());
  const [now, setNow] = useState(() => Date.parse(serverNow));

  useEffect(() => {
    const tick = window.setInterval(() => setNow(Date.now() + offset), 1000);
    return () => window.clearInterval(tick);
  }, [offset]);

  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState !== 'visible') return;
      api<LiveNumbers>('/api/live')
        .then(setLive)
        .catch(() => undefined);
    };
    const timer = window.setInterval(refresh, REFRESH_MS);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [api]);

  const left = Date.parse(weekEndsAt) - now;
  const { days, hours, minutes, seconds } = split(left);
  const lastHour = left > 0 && left <= 3600_000;

  return (
    <div className="flex flex-col gap-6 border-t border-border pt-6 lg:col-span-12 lg:flex-row lg:items-end lg:justify-between">
      <ul className="flex flex-col gap-2 text-base">
        {live.online >= ONLINE_MIN_SHOWN ? (
          <li className="flex items-center gap-3">
            <span aria-hidden="true" className="size-2.5 bg-lime" />
            <span>
              {t.rich('liveOnline', {
                num: () => (
                  <span className="data font-semibold">
                    <AnimatedNumber value={live.online} fromZero={false} />
                  </span>
                ),
              })}
            </span>
          </li>
        ) : null}
        {live.battlePlayersToday > 0 ? (
          <li className="flex items-center gap-3">
            <span aria-hidden="true" className="size-2.5 border-2 border-lime" />
            <span>
              {t.rich('liveBattles', {
                count: live.battlePlayersToday,
                num: () => (
                  <span className="data font-semibold">
                    <AnimatedNumber value={live.battlePlayersToday} fromZero={false} />
                  </span>
                ),
              })}
            </span>
          </li>
        ) : null}
      </ul>

      <div className="flex flex-col gap-2" role="timer" aria-live="off">
        <p className="text-sm text-ink-soft">{t('weekCloses')}</p>
        <p
          className={cn(
            'flex items-center gap-1.5 data text-2xl font-semibold',
            lastHour && 'text-white',
          )}
          suppressHydrationWarning
        >
          {days > 0 ? (
            <span className="mr-2 font-sans text-base font-semibold" suppressHydrationWarning>
              {t('timerDays', { count: days })}
            </span>
          ) : null}
          {[hours, minutes, seconds].map((value, index) => (
            <span key={index} className="flex items-center gap-1.5">
              {index > 0 ? <span aria-hidden="true">:</span> : null}
              <span
                className={cn(
                  'grid min-w-11 place-items-center rounded-xs border-2 px-1.5 py-1 tabular-nums',
                  lastHour ? 'border-fuchsia bg-fuchsia' : 'border-border-strong',
                )}
                suppressHydrationWarning
              >
                {pad(value)}
              </span>
            </span>
          ))}
        </p>
      </div>
    </div>
  );
}
