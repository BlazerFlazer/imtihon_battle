'use client';

import { useEffect, useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { getPathname, Link, useRouter } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';
import { AnimatedNumber } from '@/components/ui/animated-number';
import { toast } from '@/components/ui/toaster';
import type { BattleCreated, BattleSnapshot, MyBattleSummary } from '@/lib/shared/battle';
import { BATTLE_RANKED_MIN_PLAYERS, type Locale } from '@/lib/shared/constants';
import { formatNumber } from '@/lib/shared/format';
import { localize } from '@/lib/shared/localized';
import { battleXp } from '@/lib/shared/progression';
import { useApiFetch } from '@/lib/client/api-context';
import { burstFrom } from '@/lib/client/confetti';
import { useInMiniApp } from '@/lib/tma/mini-app';
import { Leaderboard } from '../../_components/leaderboard';
import { Podium } from '../../_components/podium';
import { AddOpponents } from './add-opponents';
import { RewardCard } from './reward-card';
import { celebrateLevel } from '@/components/moments/moments';
import { playSound } from '@/lib/client/sound';
import { ScrambleText } from '@/components/motion/scramble-text';
import { useHaptics } from '@/lib/haptics/context';

/** Opens a link the way a tap on it would (t.me links go through Telegram in the Mini App). */
function followLink(href: string, download?: string) {
  const anchor = document.createElement('a');
  anchor.href = href;
  if (download) anchor.download = download;
  else {
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
  }
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
}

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
  const api = useApiFetch();
  const router = useRouter();
  const inMiniApp = useInMiniApp();
  const me = entries.find((entry) => entry.userId === meId);
  const subject = localize(snapshot.subjectTitle, locale);
  const xp = me ? battleXp(me.score, me.rank, entries.length) : null;
  const haptics = useHaptics();
  const won = me?.rank === 1;
  const [summary, setSummary] = useState<MyBattleSummary | null>(null);
  const [busy, setBusy] = useState<'beat' | 'share' | null>(null);
  const shareButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    // The winner feels it in the Mini App as the podium rises.
    if (!won) return;
    haptics.notify('success');
    // The win sound once per battle, not again when the page reloads.
    const key = `ib-win-${snapshot.code}`;
    if (!sessionStorage.getItem(key)) {
      sessionStorage.setItem(key, '1');
      playSound('win');
    }
  }, [won, haptics, snapshot.code]);

  useEffect(() => {
    if (!me) return;
    api<MyBattleSummary>(`/api/battle/${snapshot.code}/me`)
      .then((data) => {
        setSummary(data);
        // A new level from this battle, celebrated once (not again on a reload of the page).
        const key = `ib-level-${snapshot.code}`;
        if (data.leveledUp && !sessionStorage.getItem(key)) {
          sessionStorage.setItem(key, '1');
          celebrateLevel(data.level, data.xp);
        }
      })
      .catch(() => undefined);
  }, [api, snapshot.code, me]);

  /** "Meni yeng!": the same questions in a new live room (asking twice reuses the open one). */
  const rematch = async () => {
    const { code } = await api<BattleCreated>(`/api/battle/${snapshot.code}/rematch`, {
      method: 'POST',
    });
    return code;
  };

  const beatMe = async () => {
    setBusy('beat');
    try {
      router.push(`/battle/${await rematch()}`);
    } catch {
      toast.error(t('rematchFailed'));
      setBusy(null);
    }
  };

  // Telegram gets the result and a link to the new room; I wait in its lobby for the friend.
  const shareTelegram = async () => {
    setBusy('share');
    void burstFrom(shareButton.current);
    try {
      const code = await rematch();
      const link = `${appUrl}${getPathname({ href: `/battle/${code}`, locale })}`;
      const text = t('beatMeText', { subject, score: formatNumber(me?.score ?? 0, locale) });
      followLink(
        `https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(text)}`,
      );
      router.push(`/battle/${code}`);
    } catch {
      toast.error(t('rematchFailed'));
      setBusy(null);
    }
  };

  const saveImage = async () => {
    const file = `imtihon-battle-${snapshot.code}.png`;
    const url = `${appUrl}/api/battle/${snapshot.code}/card?u=${encodeURIComponent(meId)}&locale=${locale}`;
    if (inMiniApp) {
      // Telegram 8.0+ downloads through its own sheet; the WebView ignores <a download>.
      const { downloadFile } = await import('@telegram-apps/sdk-react');
      if (downloadFile.isAvailable()) {
        await downloadFile(url, file).catch(() => undefined);
        return;
      }
    }
    followLink(`${url}&download`, file);
  };

  const moments = summary
    ? [
        summary.fastestMs !== null
          ? t('fastest', { seconds: (summary.fastestMs / 1000).toFixed(1) })
          : null,
        summary.bestCombo >= 2 ? t('bestCombo', { count: summary.bestCombo }) : null,
        t('levelLeft', { level: summary.level, xp: summary.xpToNext }),
      ].filter((line): line is string => line !== null)
    : [];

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
            {/* The big numbers: points, correct answers, XP. */}
            <dl className="mt-6 grid grid-cols-[1.5fr_1fr_1fr] border-y border-border">
              {[
                { label: t('statPoints'), value: <AnimatedNumber value={me.score} /> },
                {
                  label: t('statCorrect'),
                  value: (
                    <>
                      {me.correctCount}
                      <span className="text-ink-soft">/{snapshot.questionCount}</span>
                    </>
                  ),
                },
                { label: t('statXp'), value: `+${xp.xp}`, lime: true },
              ].map((stat, index) => (
                <div
                  key={stat.label}
                  className={
                    index === 0 ? 'min-w-0 py-3 pr-3' : 'min-w-0 border-l border-border py-3 pl-3'
                  }
                >
                  <dt className="text-sm text-ink-soft">{stat.label}</dt>
                  <dd
                    className={`data text-2xl font-semibold whitespace-nowrap min-[400px]:text-3xl sm:text-4xl ${stat.lime ? 'text-lime' : ''}`}
                  >
                    {stat.value}
                  </dd>
                </div>
              ))}
            </dl>
            <p className="sr-only">
              {t('summary', {
                score: formatNumber(me.score, locale),
                correct: me.correctCount,
                total: snapshot.questionCount,
                xp: xp.xp,
              })}
            </p>
            {moments.length > 0 ? (
              <ul className="mt-4 flex flex-col gap-1.5">
                {moments.map((line) => (
                  <li key={line} className="flex items-center gap-3 font-semibold">
                    <span aria-hidden="true" className="size-2.5 shrink-0 bg-lime" />
                    {line}
                  </li>
                ))}
              </ul>
            ) : null}
            {entries.length < BATTLE_RANKED_MIN_PLAYERS ? (
              <p className="mt-3 text-sm text-ink-soft">
                {t('rankedMin', { count: BATTLE_RANKED_MIN_PLAYERS })}
              </p>
            ) : null}
          </div>
        ) : null}
      </header>

      {summary?.rewards.map((reward) => (
        <RewardCard key={reward.id} reward={reward} />
      ))}

      {me ? (
        <section className="flex flex-col gap-3 rounded-sm bg-background p-4 sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button
              size="lg"
              onClick={() => void beatMe()}
              loading={busy === 'beat'}
              disabled={busy !== null}
            >
              {t('beatMe')}
            </Button>
            <p className="text-sm text-ink-soft">{t('beatMeHint')}</p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button
              ref={shareButton}
              size="lg"
              variant="secondary"
              onClick={() => void shareTelegram()}
              loading={busy === 'share'}
              disabled={busy !== null}
            >
              {t('shareTelegram')}
            </Button>
            <Button size="lg" variant="secondary" onClick={() => void saveImage()}>
              {t('saveImage')}
            </Button>
          </div>
        </section>
      ) : null}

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
