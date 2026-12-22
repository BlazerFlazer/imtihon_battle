'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { useState } from 'react';
import { Crown, PaperPlane, ProjectorScreen } from '@/components/icons';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  formatBattleCode,
  type BattleShareLinks,
  type BattleSnapshot,
  type QrMatrix,
} from '@/lib/shared/battle';
import { BATTLE_MAX_PLAYERS, type Locale } from '@/lib/shared/constants';
import { localize } from '@/lib/shared/localized';
import { cn } from '@/lib/utils';
import { QrCode } from '../../_components/qr-code';
import { CopyButton } from '@/components/motion/copy-button';
import { AnimatedNumber } from '@/components/ui/animated-number';
import { duration, exit, spring } from '@/lib/motion';
import { ScrambleText } from '@/components/motion/scramble-text';
import { useTelegramMainButton } from '@/lib/tma/main-button';
import { copyText } from './copy';

interface LobbyViewProps {
  snapshot: BattleSnapshot;
  online: string[] | null;
  share: BattleShareLinks;
  qr: QrMatrix;
  locale: Locale;
  onStart: () => Promise<boolean>;
  onCancel: () => Promise<boolean>;
  onLeave: () => Promise<boolean>;
}

export function LobbyView({
  snapshot,
  online,
  share,
  qr,
  locale,
  onStart,
  onCancel,
  onLeave,
}: LobbyViewProps) {
  const reduceMotion = useReducedMotion();
  const t = useTranslations('battle.lobbyView');
  const tb = useTranslations('battle');
  const tc = useTranslations('common');
  const te = useTranslations('errors');
  const [busy, setBusy] = useState<'start' | 'cancel' | 'leave' | null>(null);
  const act = async (kind: 'start' | 'cancel' | 'leave', action: () => Promise<boolean>) => {
    setBusy(kind);
    await action();
    setBusy(null);
  };
  // The host's Start sits on Telegram's own bottom button inside the Mini App.
  const nativeStart = useTelegramMainButton(
    snapshot.isHost
      ? {
          text: t('start'),
          enabled: snapshot.players.length > 0 && busy === null,
          loading: busy === 'start',
          onClick: () => void act('start', onStart),
        }
      : null,
  );
  const topic = snapshot.topicTitle ? localize(snapshot.topicTitle, locale) : t('allTopics');
  const shareText = t('shareText', {
    subject: localize(snapshot.subjectTitle, locale),
    code: formatBattleCode(snapshot.code),
  });
  const telegramShare = `https://t.me/share/url?url=${encodeURIComponent(share.web)}&text=${encodeURIComponent(shareText)}`;

  return (
    <div className="flex flex-1 flex-col gap-10">
      {/* The room code is the headline of the screen; the QR code sits beside it on white. */}
      <section className="grid gap-6 sm:grid-cols-[1fr_auto] sm:items-start">
        <div className="min-w-0">
          <p className="font-semibold text-ink-soft">{t('code')}</p>
          <p className="mt-2 data text-[3.5rem] leading-none font-semibold tracking-wider text-lime min-[400px]:text-[4.5rem] sm:text-[5.5rem]">
            <ScrambleText text={formatBattleCode(snapshot.code)} />
          </p>
          {snapshot.title ? (
            <h2 className="mt-6 title text-3xl text-balance break-words">{snapshot.title}</h2>
          ) : null}
          <p
            className={snapshot.title ? 'mt-1 text-lg font-semibold' : 'mt-6 text-lg font-semibold'}
          >
            {localize(snapshot.subjectTitle, locale)}, {topic}
          </p>
          <p className="text-ink-soft">
            {t('perQuestion', {
              questions: tc('questionsN', { count: snapshot.questionCount }),
              seconds: snapshot.questionTimeMs / 1000,
            })}
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            <CopyButton
              size="sm"
              variant="secondary"
              text={share.web}
              label={t('copyLink')}
              copiedLabel={tc('copiedShort')}
              toastText={t('copied')}
              failedText={te('COPY_FAILED')}
            />
            <Button size="sm" variant="secondary" leftIcon={<PaperPlane />} asChild>
              <a href={telegramShare} target="_blank" rel="noopener noreferrer">
                {t('sendTelegram')}
              </a>
            </Button>
            {share.miniApp ? (
              <Button
                size="sm"
                variant="ghost"
                onClick={() =>
                  void copyText(share.miniApp ?? '', t('miniAppCopied'), te('COPY_FAILED'))
                }
              >
                {t('miniApp')}
              </Button>
            ) : null}
          </div>
        </div>
        <figure className="flex flex-col gap-2 sm:items-end">
          <QrCode qr={qr} label={t('qrLabel', { url: share.web })} className="size-44" />
          <figcaption className="text-sm text-ink-soft">{t('scan')}</figcaption>
        </figure>
      </section>

      <section aria-labelledby="players-heading" className="flex-1">
        <div className="flex items-baseline justify-between gap-4 border-b-2 border-border-strong pb-2">
          <h2 id="players-heading" className="title text-2xl">
            {t('players')}
          </h2>
          <span className="data text-lg" aria-live="polite">
            <AnimatedNumber value={snapshot.players.length} fromZero={false} />/{BATTLE_MAX_PLAYERS}
          </span>
        </div>
        {snapshot.players.length === 0 ? (
          <p className="py-6 text-ink-soft">{t('empty')}</p>
        ) : (
          <ul className="grid sm:grid-cols-2 sm:gap-x-8">
            <AnimatePresence initial={false}>
              {snapshot.players.map((player) => {
                const isOnline = online === null || online.includes(player.userId);
                return (
                  <motion.li
                    key={player.userId}
                    layout={reduceMotion ? false : 'position'}
                    // A new player slides in from the right; one who leaves just fades.
                    initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, transition: exit(duration.base) }}
                    transition={reduceMotion ? { duration: duration.base } : spring.smooth}
                    className="flex min-h-16 items-center gap-3 border-b border-border"
                  >
                    <Avatar name={player.name} src={player.photoUrl} size="sm" pro={player.isPro} />
                    <span className="min-w-0 flex-1 truncate font-semibold">{player.name}</span>
                    {player.isHost ? (
                      <Crown className="size-4 shrink-0 text-lime" aria-label={tb('host')} />
                    ) : null}
                    <span
                      className={cn(
                        'shrink-0 text-sm',
                        isOnline ? 'text-foreground' : 'text-ink-soft',
                      )}
                    >
                      {isOnline ? t('online') : t('offline')}
                    </span>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        )}
      </section>

      {snapshot.isHost ? (
        <div className="sticky bottom-0 -mx-4 flex flex-col gap-2 border-t border-border bg-background px-4 py-4 sm:flex-row sm:items-center">
          {nativeStart ? null : (
            <Button
              size="xl"
              className="sm:min-w-56"
              loading={busy === 'start'}
              disabled={snapshot.players.length === 0 || busy !== null}
              onClick={() => void act('start', onStart)}
            >
              {t('start')}
            </Button>
          )}
          <div className="flex gap-2 sm:ml-auto">
            <Button
              variant="secondary"
              size="sm"
              className="flex-1"
              leftIcon={<ProjectorScreen />}
              asChild
            >
              <Link href={`/battle/${snapshot.code}/screen`} target="_blank">
                {tb('projector')}
              </Link>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="flex-1"
              loading={busy === 'cancel'}
              disabled={busy !== null}
              onClick={() => void act('cancel', onCancel)}
            >
              {t('cancel')}
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-4 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-lg font-semibold" role="status">
            {t('waiting', { name: snapshot.hostName })}
          </p>
          <Button
            variant="secondary"
            size="sm"
            loading={busy === 'leave'}
            onClick={() => void act('leave', onLeave)}
          >
            {t('leave')}
          </Button>
        </div>
      )}
    </div>
  );
}
