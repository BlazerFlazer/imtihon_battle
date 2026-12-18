'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Crown, LogOut, MonitorPlay, Play, Send, Smartphone } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { useState } from 'react';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  formatBattleCode,
  type BattleShareLinks,
  type BattleSnapshot,
  type QrMatrix,
} from '@/lib/shared/battle';
import { BATTLE_MAX_PLAYERS, BATTLE_QUESTION_TIME_MS, type Locale } from '@/lib/shared/constants';
import { localize } from '@/lib/shared/localized';
import { cn } from '@/lib/utils';
import { QrCode } from '../../_components/qr-code';
import { AvatarStack } from '@/components/motion/avatar-stack';
import { CopyButton } from '@/components/motion/copy-button';
import { AnimatedNumber } from '@/components/ui/animated-number';
import { blur, duration, exit, spring } from '@/lib/motion';
import { ScrambleText } from '@/components/motion/scramble-text';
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
  const topic = snapshot.topicTitle ? localize(snapshot.topicTitle, locale) : t('allTopics');
  const shareText = t('shareText', {
    subject: localize(snapshot.subjectTitle, locale),
    code: formatBattleCode(snapshot.code),
  });
  const telegramShare = `https://t.me/share/url?url=${encodeURIComponent(share.web)}&text=${encodeURIComponent(shareText)}`;

  return (
    <div className="flex flex-1 flex-col gap-6">
      {/* The room ticket: the code is the big print, the QR code is the stub. */}
      <section className="grid gap-5 overflow-hidden rounded-card border-2 border-edge bg-card p-5 shadow-(--elev-sticker) sm:grid-cols-[1fr_auto] sm:p-6">
        <div className="min-w-0">
          <p className="font-hand text-xl leading-none text-primary-ink">{t('code')}</p>
          <p className="mt-2 font-display text-[3rem] leading-none tracking-wide tabular-nums min-[400px]:text-[3.5rem] sm:text-[4rem]">
            <ScrambleText
              text={formatBattleCode(snapshot.code)}
              className="mark-marker font-mono"
            />
          </p>
          <p className="mt-4 text-base font-semibold">
            {localize(snapshot.subjectTitle, locale)} · {topic}
          </p>
          <p className="text-sm text-ink-soft">
            {t('perQuestion', {
              questions: tc('questionsN', { count: snapshot.questionCount }),
              seconds: BATTLE_QUESTION_TIME_MS / 1000,
            })}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <CopyButton
              size="sm"
              variant="secondary"
              text={share.web}
              label={t('copyLink')}
              copiedLabel={tc('copiedShort')}
              toastText={t('copied')}
              failedText={te('COPY_FAILED')}
            />
            <Button size="sm" variant="secondary" leftIcon={<Send />} asChild>
              <a href={telegramShare} target="_blank" rel="noopener noreferrer">
                {t('sendTelegram')}
              </a>
            </Button>
            {share.miniApp ? (
              <Button
                size="sm"
                variant="ghost"
                leftIcon={<Smartphone />}
                onClick={() =>
                  void copyText(share.miniApp ?? '', t('miniAppCopied'), te('COPY_FAILED'))
                }
              >
                {t('miniApp')}
              </Button>
            ) : null}
          </div>
        </div>
        <figure className="flex flex-col items-center gap-2 justify-self-center sm:border-l-2 sm:border-dashed sm:border-border sm:pl-6">
          <QrCode qr={qr} label={t('qrLabel', { url: share.web })} className="size-40" />
          <figcaption className="font-hand text-lg leading-none text-ink-soft">
            {t('scan')}
          </figcaption>
        </figure>
      </section>

      <section aria-labelledby="players-heading" className="flex-1">
        <div className="flex items-baseline justify-between gap-3">
          <div className="flex items-center gap-3">
            <h2 id="players-heading" className="text-lg">
              {t('players')}
            </h2>
            {/* Who is in, at a glance: a stack that fans out on hover. */}
            {snapshot.players.length > 1 ? (
              <AvatarStack
                people={snapshot.players.map((player) => ({
                  id: player.userId,
                  name: player.name,
                  photoUrl: player.photoUrl,
                }))}
                max={5}
                label={t('players')}
                className="hidden sm:block"
              />
            ) : null}
          </div>
          <span
            className="font-hand text-xl leading-none text-primary-ink tabular-nums"
            aria-live="polite"
          >
            <AnimatedNumber value={snapshot.players.length} fromZero={false} /> /{' '}
            {BATTLE_MAX_PLAYERS}
          </span>
        </div>
        {snapshot.players.length === 0 ? (
          <p className="mt-3 rounded-card border-2 border-dashed border-border-strong/40 p-6 text-center font-hand text-xl leading-snug text-primary-ink">
            <span className="text-shimmer">{t('empty')}</span>
          </p>
        ) : (
          <ul className="mt-3 grid grid-cols-3 gap-2 min-[480px]:grid-cols-4 sm:grid-cols-5">
            <AnimatePresence initial={false}>
              {snapshot.players.map((player) => {
                const isOnline = online === null || online.includes(player.userId);
                return (
                  <motion.li
                    key={player.userId}
                    layout={reduceMotion ? false : 'position'}
                    // A new player's tag flies in from the right and lands with a small bounce;
                    // one who leaves drops away quicker than they came.
                    initial={
                      reduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, x: 48, rotate: 8, scale: 0.8, filter: blur.soft }
                    }
                    animate={{ opacity: 1, x: 0, rotate: 0, scale: 1, filter: blur.none }}
                    exit={
                      reduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, scale: 0.7, y: 12, transition: exit(duration.slow) }
                    }
                    transition={reduceMotion ? { duration: duration.base } : spring.bouncy}
                    // Name tags stuck on the wall, each at its own slight angle.
                    className="flex min-w-0 flex-col items-center gap-1.5 rounded-[6px] border-2 border-edge bg-card px-1 pt-2.5 pb-2 shadow-[2px_2px_0_var(--edge)] odd:-rotate-1 even:rotate-1"
                  >
                    <span className="relative">
                      <Avatar name={player.name} src={player.photoUrl} pro={player.isPro} />
                      <span
                        className={cn(
                          'absolute right-0 bottom-0 size-3 rounded-full border-2 border-card',
                          isOnline ? 'bg-ok' : 'bg-border-strong',
                        )}
                        aria-hidden="true"
                      />
                    </span>
                    <span className="flex w-full items-center justify-center gap-1 text-xs font-bold">
                      {player.isHost ? (
                        <Crown
                          className="size-3.5 shrink-0 text-warning-ink"
                          aria-label={tb('host')}
                        />
                      ) : null}
                      <span className="truncate">{player.name}</span>
                    </span>
                    <span className="sr-only">{isOnline ? t('online') : t('offline')}</span>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        )}
      </section>

      {snapshot.isHost ? (
        <div className="sticky bottom-4 flex flex-col gap-2 rounded-card border-2 border-edge bg-background/95 p-3 shadow-(--elev-sticker) backdrop-blur-md">
          <Button
            size="xl"
            fullWidth
            leftIcon={<Play />}
            loading={busy === 'start'}
            disabled={snapshot.players.length === 0 || busy !== null}
            onClick={() => void act('start', onStart)}
          >
            {t('start')}
          </Button>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              size="sm"
              className="flex-1"
              leftIcon={<MonitorPlay />}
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
        <div className="flex flex-col items-center gap-3 text-center">
          <p className="flex items-center gap-2 font-bold" role="status">
            <span
              className="size-2.5 animate-pulse rounded-full bg-check motion-reduce:animate-none"
              aria-hidden="true"
            />
            <span className="text-shimmer">{t('waiting', { name: snapshot.hostName })}</span>
          </p>
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<LogOut />}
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
