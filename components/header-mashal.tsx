'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { Mashal } from '@/components/mashal';

/**
 * Mashʼal in the Mini App header: the streak at a glance, a link to the profile. It flares with
 * every answer (tests and battles send `ib:answered`) and relights when the answer starts the
 * day's streak. Not shown on the website, where the dashboard and profile carry it.
 */
export function HeaderMashal({ streak, atRisk }: { streak: number; atRisk: boolean }) {
  const t = useTranslations('common');
  const [state, setState] = useState({ streak, atRisk, flare: 0 });

  useEffect(() => setState((current) => ({ ...current, streak, atRisk })), [streak, atRisk]);

  useEffect(() => {
    const onAnswer = (event: Event) => {
      const next = (event as CustomEvent<{ streak: number | null }>).detail?.streak;
      setState((current) => ({
        streak: typeof next === 'number' ? next : current.streak,
        // One answer today is enough: the torch burns fully again.
        atRisk: false,
        flare: current.flare + 1,
      }));
    };
    window.addEventListener('ib:answered', onAnswer);
    return () => window.removeEventListener('ib:answered', onAnswer);
  }, []);

  return (
    <Link
      href="/profile"
      className="hidden h-10 items-center gap-1.5 rounded-xs px-1.5 focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-solid tma:inline-flex"
      aria-label={t('streakLabel', { count: state.streak })}
    >
      <Mashal
        streak={state.streak}
        dim={state.atRisk}
        flare={state.flare}
        label=""
        className="h-8 w-6"
      />
      <span className="data text-base font-semibold" aria-hidden="true">
        {state.streak}
      </span>
    </Link>
  );
}
