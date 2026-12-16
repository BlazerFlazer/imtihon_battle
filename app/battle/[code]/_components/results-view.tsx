'use client';

import { House, Share2, Swords } from 'lucide-react';
import type { Route } from 'next';
import Link from 'next/link';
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
  const me = entries.find((entry) => entry.userId === meId);
  const subject = localize(snapshot.subjectTitle, locale);
  const xp = me ? battleXp(me.score, me.rank, entries.length) : null;

  const shareResult = async () => {
    const text = me
      ? `Imtihon Battle'da ${subject} boʻyicha battleda ${entries.length} kishidan ${me.rank}-oʻrinni oldim: ${formatNumber(me.score)} ball! Sen ham sinab koʻr:`
      : `Imtihon Battle'da ${subject} boʻyicha battle boʻldi. Sen ham sinab koʻr:`;
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: 'Imtihon Battle', text, url: appUrl });
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') return;
      }
    }
    await copyText(`${text} ${appUrl}`, 'Natija nusxalandi — doʻstlaringizga yuboring');
  };

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="font-display text-[1.75rem] leading-tight text-balance sm:text-[2.25rem]">
          Battle yakunlandi
        </h1>
        <p className="mt-1 text-ink-soft">
          {subject} · {snapshot.questionCount} ta savol · {entries.length} ta oʻyinchi
        </p>
      </header>

      <Podium entries={entries} meId={meId} />

      {me && xp ? (
        // The marked result slip: the place is written large by the examiner, circled in red.
        <section className="relative overflow-hidden rounded-card border-2 border-edge bg-card bg-ruled p-5 text-center shadow-(--elev-sticker)">
          <p className="relative mx-auto w-fit px-5 py-1 font-display text-[2.5rem] leading-tight tabular-nums">
            {me.rank}-oʻrin
            <InkCircle stretch animate className="absolute inset-0 size-full text-check" />
          </p>
          <p className="mt-2 font-semibold">
            {formatNumber(me.score)} ball · {me.correctCount} / {snapshot.questionCount} toʻgʻri · +
            {xp.xp} XP
          </p>
          {entries.length < BATTLE_RANKED_MIN_PLAYERS ? (
            <p className="mt-2 font-hand text-lg leading-snug text-error-ink">
              Reyting XP kamida {BATTLE_RANKED_MIN_PLAYERS} kishilik battlelarda hisoblanadi.
            </p>
          ) : null}
        </section>
      ) : null}

      <section aria-labelledby="final-board">
        <h2 id="final-board" className="mb-3 text-lg">
          Yakuniy jadval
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
          Natijani ulashish
        </Button>
        <Button size="lg" variant="secondary" className="sm:flex-1" leftIcon={<Swords />} asChild>
          <Link href={'/battle' as Route}>Yangi battle</Link>
        </Button>
        <Button size="lg" variant="ghost" className="sm:flex-1" leftIcon={<House />} asChild>
          <Link href={'/dashboard' as Route}>Bosh sahifa</Link>
        </Button>
      </div>
    </div>
  );
}
