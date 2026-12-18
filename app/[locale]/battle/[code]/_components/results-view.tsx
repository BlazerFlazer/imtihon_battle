'use client';

import { useEffect } from 'react';
import { House, Share2, Swords } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { InkCircle } from '@/components/ink/marks';
import { Button } from '@/components/ui/button';
import type { BattleSnapshot } from '@/lib/shared/battle';
import { BATTLE_RANKED_MIN_PLAYERS, type Locale } from '@/lib/shared/constants';
import { formatNumber } from '@/lib/shared/format';
import { localize } from '@/lib/shared/localized';
import { battleXp } from '@/lib/shared/progression';
import { Leaderboard } from '../../_components/leaderboard';
import { Podium } from '../../_components/podium';
import { AddOpponents } from './add-opponents';
import { RevealText } from '@/components/motion/reveal-text';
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
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="font-display text-[1.75rem] leading-tight text-balance sm:text-[2.25rem]">
          <RevealText text={t('title')} />
        </h1>
        <p className="mt-1 text-ink-soft">
          {t('meta', {
            subject,
            questions: tc('questionsN', { count: snapshot.questionCount }),
            players: tc('playersN', { count: entries.length }),
          })}
        </p>
      </header>

      <Podium entries={entries} meId={meId} />

      {me && xp ? (
        // The marked result slip: the place is written large by the examiner, circled in red.
        <section className="relative overflow-hidden rounded-card border-2 border-edge bg-card bg-ruled p-5 text-center shadow-(--elev-sticker)">
          <p className="relative mx-auto w-fit px-5 py-1 font-display text-[2.5rem] leading-tight tabular-nums">
            {/* The place decodes itself once the podium has risen. */}
            <ScrambleText text={t('place', { rank: me.rank })} delayMs={700} durationMs={520} />
            <InkCircle stretch animate className="absolute inset-0 size-full text-check" />
          </p>
          <p className="mt-2 font-semibold">
            {t('summary', {
              score: formatNumber(me.score, locale),
              correct: me.correctCount,
              total: snapshot.questionCount,
              xp: xp.xp,
            })}
          </p>
          {entries.length < BATTLE_RANKED_MIN_PLAYERS ? (
            <p className="mt-2 font-hand text-lg leading-snug text-error-ink">
              {t('rankedMin', { count: BATTLE_RANKED_MIN_PLAYERS })}
            </p>
          ) : null}
        </section>
      ) : null}

      <section aria-labelledby="final-board">
        <h2 id="final-board" className="mb-3 text-lg">
          {t('table')}
        </h2>
        <Leaderboard entries={entries} meId={meId} limit={100} />
      </section>

      {me ? <AddOpponents code={snapshot.code} /> : null}

      <div className="flex flex-col gap-2 sm:flex-row">
        <Button
          size="lg"
          className="sm:flex-1"
          leftIcon={<Share2 />}
          onClick={() => void shareResult()}
        >
          {t('share')}
        </Button>
        <Button size="lg" variant="secondary" className="sm:flex-1" leftIcon={<Swords />} asChild>
          <Link href={'/battle'}>{t('newBattle')}</Link>
        </Button>
        <Button size="lg" variant="ghost" className="sm:flex-1" leftIcon={<House />} asChild>
          <Link href={'/dashboard'}>{t('home')}</Link>
        </Button>
      </div>
    </div>
  );
}
