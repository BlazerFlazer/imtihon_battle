'use client';

import { useTranslations } from 'next-intl';
import type { Route } from 'next';
import { Link } from '@/i18n/navigation';
import { PRO_HREF } from '@/lib/routes';
import { useEffect, useState } from 'react';
import { Check } from '@/components/icons';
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
      className={cn('flex w-full max-w-md flex-col', className)}
    >
      <h2 id="paywall-title" className="title text-4xl text-balance">
        {t('title', { count: FREE_DAILY_QUESTION_LIMIT })}
      </h2>
      <p className="mt-4 text-base text-pretty text-ink-soft">{t('resetsIn')}</p>
      <p className="mt-1 data text-5xl leading-none font-semibold" aria-live="off">
        {left === null ? '--:--:--' : formatCountdown(left)}
      </p>

      <WebOnly>
        <div className="mt-8 border-t-2 border-border-strong pt-4">
          <p className="font-semibold">{t('keepGoing')}</p>
          <ul className="mt-3 flex flex-col gap-2">
            {perks.map((perk) => (
              <li key={perk} className="flex items-start gap-2 text-sm">
                <Check className="mt-0.5 size-4 shrink-0 text-success-ink" />
                {t(perk)}
              </li>
            ))}
          </ul>
          <Button asChild size="lg" fullWidth className="mt-6">
            <Link href={PRO_HREF}>{t('getPro')}</Link>
          </Button>
        </div>
      </WebOnly>

      {onBack ? (
        <Button variant="ghost" className="mt-4 self-start" onClick={onBack}>
          {t('back')}
        </Button>
      ) : (
        <Button asChild variant="ghost" className="mt-4 self-start">
          <Link href={backHref}>{t('back')}</Link>
        </Button>
      )}
    </section>
  );
}
