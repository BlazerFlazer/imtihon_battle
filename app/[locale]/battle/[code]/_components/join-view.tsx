'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import type { BattleSnapshot } from '@/lib/shared/battle';
import type { Locale } from '@/lib/shared/constants';
import { localize } from '@/lib/shared/localized';
import { useTelegramMainButton } from '@/lib/tma/main-button';

export function JoinView({
  snapshot,
  locale,
  onJoin,
}: {
  snapshot: BattleSnapshot;
  locale: Locale;
  onJoin: () => Promise<boolean>;
}) {
  const [busy, setBusy] = useState(false);
  const t = useTranslations('battle.invite');
  const tj = useTranslations('battle.join');
  const tc = useTranslations('common');
  const tf = useTranslations('battle.create');
  const shown = snapshot.players.slice(0, 6);
  const running = snapshot.status === 'IN_PROGRESS';
  const join = async () => {
    setBusy(true);
    await onJoin();
    setBusy(false);
  };
  const nativeJoin = useTelegramMainButton(
    snapshot.joinable
      ? { text: tj('submit'), enabled: !busy, loading: busy, onClick: () => void join() }
      : null,
  );

  return (
    <section className="flex w-full max-w-xl flex-1 flex-col justify-center gap-8 py-8">
      <div>
        <h1 className="title text-[2.5rem] text-balance break-words sm:text-6xl">
          {t('title', { name: snapshot.hostName })}
        </h1>
        <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 border-y border-border py-4">
          <dt className="text-ink-soft">{tf('subject')}</dt>
          <dd className="font-semibold">{localize(snapshot.subjectTitle, locale)}</dd>
          {snapshot.topicTitle ? (
            <>
              <dt className="text-ink-soft">{tf('topic')}</dt>
              <dd className="font-semibold">{localize(snapshot.topicTitle, locale)}</dd>
            </>
          ) : null}
          <dt className="text-ink-soft">{tf('count')}</dt>
          <dd className="data font-semibold">{snapshot.questionCount}</dd>
        </dl>
      </div>
      {shown.length > 0 ? (
        <div className="flex items-center gap-4">
          <div className="flex -space-x-3">
            {shown.map((player) => (
              <Avatar
                key={player.userId}
                name={player.name}
                src={player.photoUrl}
                size="sm"
                className="ring-2 ring-background"
              />
            ))}
          </div>
          <span className="font-semibold">
            {tc('playersN', { count: snapshot.players.length })}
          </span>
        </div>
      ) : null}
      {snapshot.joinable ? (
        <div className="flex flex-col gap-4">
          {nativeJoin ? null : (
            <Button
              size="xl"
              fullWidth
              className="sm:w-auto sm:self-start"
              loading={busy}
              onClick={() => void join()}
            >
              {tj('submit')}
            </Button>
          )}
          <p className="text-sm text-ink-soft">
            {running ? t('running') : ''}
            {t('noLimit')}
          </p>
        </div>
      ) : (
        <p className="rounded-xs border-2 border-error-ink px-4 py-3 font-semibold text-error-ink">
          {t('full')}
        </p>
      )}
    </section>
  );
}
