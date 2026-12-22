'use client';

import { useTranslations } from 'next-intl';
import { Link, useRouter } from '@/i18n/navigation';
import { BadgeCelebration } from '@/components/badge-celebration';
import { Moments } from '@/components/moments/moments';
import { Eye, ProjectorScreen } from '@/components/icons';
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
import { StartCountdown } from './start-countdown';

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
  const t = useTranslations('battle');
  const { snapshot, offset, online, connection, actions } = useBattle({
    initial,
    realtime,
    userId,
  });
  const now = useServerNow(offset, initial.serverNow);
  const phase = livePhase(snapshot, now);
  const participant = snapshot.isPlayer || snapshot.isHost;
  const live = phase === 'countdown' || phase === 'question' || phase === 'reveal';

  let content;
  if (phase === 'cancelled') {
    content = (
      <EmptyState
        className="py-16"
        title={t('cancelledTitle')}
        note={t('cancelledNote')}
        description={t('cancelledText')}
        action={
          <Button asChild>
            <Link href={'/battle'}>{t('battles')}</Link>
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
          if (left) router.push('/battle');
          return left;
        }}
      />
    );
  } else if (phase === 'countdown') {
    // The very first question gets the full-screen "3, 2, 1, Boshla!".
    content =
      snapshot.question?.index === 0 ? (
        <StartCountdown startsAt={snapshot.question.startsAt} now={now} />
      ) : (
        <CountdownSplash snapshot={snapshot} now={now} />
      );
  } else {
    content = (
      <>
        {snapshot.isHost && !snapshot.isPlayer ? (
          <p className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xs bg-background px-4 py-2 text-sm font-semibold">
            <span className="inline-flex items-center gap-2">
              <Eye className="size-4" />
              {t('watching')}
            </span>
            <Link
              href={`/battle/${snapshot.code}/screen`}
              target="_blank"
              className="inline-flex items-center gap-2 link-ink"
            >
              <ProjectorScreen className="size-4" />
              {t('projector')}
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
    <BattleFrame
      code={snapshot.code}
      playerCount={snapshot.players.length}
      connection={connection}
      // Every player's final screen is a bright one: the gradient, whatever the place.
      stage={live || phase === 'finished' ? 'live' : 'calm'}
    >
      {content}
      {/* Mounted once the game is over: the final standings may have earned a badge. */}
      {phase === 'finished' ? (
        <>
          <BadgeCelebration />
          <Moments />
        </>
      ) : null}
    </BattleFrame>
  );
}
