'use client';

import { useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';
import type { BattleSnapshot } from '@/lib/shared/battle';
import { BATTLE_RANKED_MIN_PLAYERS, type Locale } from '@/lib/shared/constants';
import { formatNumber } from '@/lib/shared/format';
import { localize } from '@/lib/shared/localized';
import { battleXp } from '@/lib/shared/progression';
import { Leaderboard } from '../../_components/leaderboard';
import { Podium } from '../../_components/podium';
import { AddOpponents } from './add-opponents';
import { ScrambleText } from '@/components/motion/scramble-text';
import { useHaptics } from '@/lib/haptics/context';
import { copyText } from './copy';

export function ResultsView({
  snapshot,
  meId,
  locale,
  appUrl,
}: {
  snapshot: BattleSnapshot;
  meId: string;
  locale: Locale;
  appUrl: string;
}) {
  const entries = snapshot.leaderboard;
  const t = useTranslations('battle.results');
  const tc = useTranslations('common');
  const te = useTranslations('errors');
  const me = entries.find((entry) => entry.userId === meId);
  const subject = localize(snapshot.subjectTitle, locale);
  const xp = me ? battleXp(me.score, me.rank, entries.length) : null;
  const haptics = useHaptics();
  const won = me?.rank === 1;
  useEffect(() => {
    // The winner feels it in the Mini App as the podium rises.
    if (won) haptics.notify('success');
  }, [won, haptics]);

  const shareResult = async () => {
    const text = me
      ? t('shareMe', {
          subject,
          players: entries.length,
          rank: me.rank,
          score: formatNumber(me.score, locale),
        })
      : t('shareAll', { subject });
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: 'Imtihon Battle', text, url: appUrl });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
      }
    }
    await copyText(`${text} ${appUrl}`, t('copied'), te('COPY_FAILED'));
  };

  return (
    <div className="flex flex-col gap-4">
      <header className="overflow-hidden rounded-sm bg-background p-5 sm:p-8">
        <h1 className="title text-[2rem] text-balance break-words sm:text-5xl">{t('title')}</h1>
        <p className="mt-2 text-ink-soft">
          {t('meta', {
            subject,
            questions: tc('questionsN', { count: snapshot.questionCount }),
            players: tc('playersN', { count: entries.length }),
          })}
        </p>
        {me && xp ? (
          <div className="mt-8 border-t border-border pt-6">
            <p className="overflow-hidden title text-[4.5rem] leading-[0.85] whitespace-nowrap text-lime min-[400px]:text-[5.5rem] sm:text-[8rem]">
              {/* The place decodes itself once the podium has risen. */}
              <ScrambleText text={t('place', { rank: me.rank })} delayMs={700} durationMs={520} />
            </p>
            <p className="mt-4 data text-lg font-semibold">
              {t('summary', {
                score: formatNumber(me.score, locale),
                correct: me.correctCount,
                total: snapshot.questionCount,
                xp: xp.xp,
              })}
            </p>
            {entries.length < BATTLE_RANKED_MIN_PLAYERS ? (
              <p className="mt-2 text-sm text-ink-soft">
                {t('rankedMin', { count: BATTLE_RANKED_MIN_PLAYERS })}
              </p>
            ) : null}
          </div>
        ) : null}
      </header>

      <section className="rounded-sm bg-background px-5 pt-8 sm:px-8">
        <Podium entries={entries} meId={meId} />
      </section>

      <section aria-labelledby="final-board" className="rounded-sm bg-background p-5 sm:p-8">
        <h2 id="final-board" className="mb-4 title text-2xl">
          {t('table')}
        </h2>
        <Leaderboard entries={entries} meId={meId} limit={100} />
      </section>

      {me ? <AddOpponents code={snapshot.code} /> : null}

      <div className="flex flex-col gap-2 rounded-sm bg-background p-4 sm:flex-row">
        <Button size="lg" onClick={() => void shareResult()}>
          {t('share')}
        </Button>
        <Button size="lg" variant="secondary" asChild>
          <Link href={'/battle'}>{t('newBattle')}</Link>
        </Button>
        <Button size="lg" variant="ghost" className="sm:ml-auto" asChild>
          <Link href={'/dashboard'}>{t('home')}</Link>
        </Button>
      </div>
    </div>
  );
}
