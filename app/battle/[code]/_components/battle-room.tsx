'use client';

import { Ban, Eye, MonitorPlay } from 'lucide-react';
import type { Route } from 'next';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BadgeCelebration } from '@/components/badge-celebration';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { livePhase, useBattle, useServerNow } from '@/lib/client/battle/use-battle';
import type { BattleShareLinks, BattleSnapshot, QrMatrix } from '@/lib/shared/battle';
import type { BattleRealtimeConfig } from '@/lib/shared/battle-realtime';
import type { Locale } from '@/lib/shared/constants';
import { BattleFrame } from './battle-frame';
import { JoinView } from './join-view';
import { LobbyView } from './lobby-view';
import { ResultsView } from './results-view';
import { CountdownSplash, RoundView } from './round-view';

interface BattleRoomProps {
  initial: BattleSnapshot;
  realtime: BattleRealtimeConfig;
  userId: string;
  locale: Locale;
  share: BattleShareLinks;
  qr: QrMatrix;
  appUrl: string;
}

export function BattleRoom({
  initial,
  realtime,
  userId,
  locale,
  share,
  qr,
  appUrl,
}: BattleRoomProps) {
  const router = useRouter();
  const { snapshot, offset, online, connection, actions } = useBattle({
    initial,
    realtime,
    userId,
  });
  const now = useServerNow(offset, initial.serverNow);
  const phase = livePhase(snapshot, now);
  const participant = snapshot.isPlayer || snapshot.isHost;

  let content;
  if (phase === 'cancelled') {
    content = (
      <EmptyState
        art={<Ban className="size-10 text-ink-soft" aria-hidden="true" />}
        title="Battle bekor qilindi"
        note="bu safar boʻlmadi"
        description="Host bu battleni yopdi. Yangisini yaratishingiz yoki boshqa kod bilan qoʻshilishingiz mumkin."
        action={
          <Button asChild>
            <Link href={'/battle' as Route}>Battlelar</Link>
          </Button>
        }
      />
    );
  } else if (phase === 'finished') {
    content = <ResultsView snapshot={snapshot} meId={userId} locale={locale} appUrl={appUrl} />;
  } else if (!participant) {
    content = <JoinView snapshot={snapshot} locale={locale} onJoin={actions.join} />;
  } else if (phase === 'lobby') {
    content = (
      <LobbyView
        snapshot={snapshot}
        online={online}
        share={share}
        qr={qr}
        locale={locale}
        onStart={actions.start}
        onCancel={actions.cancel}
        onLeave={async () => {
          const left = await actions.leave();
          if (left) router.push('/battle' as Route);
          return left;
        }}
      />
    );
  } else if (phase === 'countdown') {
    content = <CountdownSplash snapshot={snapshot} now={now} />;
  } else {
    content = (
      <>
        {snapshot.isHost && !snapshot.isPlayer ? (
          <p className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-field bg-muted px-4 py-2 text-sm font-semibold">
            <span className="inline-flex items-center gap-2">
              <Eye className="size-4" aria-hidden="true" />
              Siz host sifatida kuzatyapsiz
            </span>
            <Link
              href={`/battle/${snapshot.code}/screen` as Route}
              target="_blank"
              className="inline-flex items-center gap-1.5 font-bold text-primary-ink hover:underline"
            >
              <MonitorPlay className="size-4" aria-hidden="true" />
              Proyektor
            </Link>
          </p>
        ) : null}
        <RoundView
          snapshot={snapshot}
          phase={phase}
          now={now}
          locale={locale}
          meId={userId}
          onAnswer={(index) => void actions.answer(index)}
          onNext={() => void actions.next()}
        />
      </>
    );
  }

  return (
    <BattleFrame code={snapshot.code} playerCount={snapshot.players.length} connection={connection}>
      {content}
      {/* Mounted once the game is over: the final standings may have earned a badge. */}
      {phase === 'finished' ? <BadgeCelebration locale={locale} /> : null}
    </BattleFrame>
  );
}
