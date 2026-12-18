'use client';

import { Check, Crown, Hourglass } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { Route } from 'next';
import { Link } from '@/i18n/navigation';
import { PRO_HREF } from '@/lib/routes';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { WebOnly } from '@/lib/tma/mini-app';
import { FREE_DAILY_QUESTION_LIMIT } from '@/lib/shared/constants';
import { cn } from '@/lib/utils';

function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return [h, m, s].map((part) => String(part).padStart(2, '0')).join(':');
}

const perks = ['perkUnlimited', 'perkSolutions', 'perkMistakes'] as const;

/** Shown instead of an error when the free daily questions are used up. */
export function DailyLimitPaywall({
  resetsAt,
  backHref,
  onBack,
  className,
}: {
  resetsAt: string;
  backHref: Route;
  /** Inside a dialog: close it instead of navigating to the page that is already open. */
  onBack?: () => void;
  className?: string;
}) {
  const [now, setNow] = useState<number | null>(null);
  const t = useTranslations('common.paywall');
  useEffect(() => {
    setNow(Date.now());
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const left = now === null ? null : Date.parse(resetsAt) - now;

  return (
    <section
      aria-labelledby="paywall-title"
      className={cn('mx-auto flex w-full max-w-md flex-col items-center text-center', className)}
    >
      <span className="relative mb-5 grid size-20 -rotate-3 place-items-center rounded-full border-2 border-edge bg-warning-soft text-warning-ink">
        <Hourglass className="size-10" aria-hidden="true" />
      </span>
      <h2 id="paywall-title" className="text-2xl text-balance">
        {t('title', { count: FREE_DAILY_QUESTION_LIMIT })}
      </h2>
      <p className="mt-2 text-base text-pretty text-ink-soft">{t('resetsIn')}</p>
      <p className="mt-1 font-display text-3xl text-primary-ink tabular-nums" aria-live="off">
        {left === null ? '––:––:––' : formatCountdown(left)}
      </p>

      <WebOnly>
        <div className="mt-6 w-full rounded-card border-2 border-edge bg-card p-5 text-left shadow-(--elev-sticker)">
          <p className="flex items-center gap-2 font-display">
            <Crown className="size-5 text-pro-to" aria-hidden="true" />
            {t('keepGoing')}
          </p>
          <ul className="mt-3 flex flex-col gap-2">
            {perks.map((perk) => (
              <li key={perk} className="flex items-start gap-2 text-sm">
                <Check className="mt-0.5 size-4 shrink-0 text-success-ink" aria-hidden="true" />
                {t(perk)}
              </li>
            ))}
          </ul>
          <Button asChild variant="pro" size="lg" fullWidth className="mt-5">
            <Link href={PRO_HREF}>{t('getPro')}</Link>
          </Button>
        </div>
      </WebOnly>

      {onBack ? (
        <Button variant="ghost" className="mt-3" onClick={onBack}>
          {t('back')}
        </Button>
      ) : (
        <Button asChild variant="ghost" className="mt-3">
          <Link href={backHref}>{t('back')}</Link>
        </Button>
      )}
    </section>
  );
}
