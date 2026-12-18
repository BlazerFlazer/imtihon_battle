'use client';

import { LogIn, Swords } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import type { BattleSnapshot } from '@/lib/shared/battle';
import type { Locale } from '@/lib/shared/constants';
import { localize } from '@/lib/shared/localized';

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
  const shown = snapshot.players.slice(0, 6);
  const running = snapshot.status === 'IN_PROGRESS';

  return (
    <section className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-5 py-8 text-center">
      {/* A challenge card pinned to the heat map. */}
      <span
        className="bg-thermal grid size-20 -rotate-6 place-items-center rounded-[10px] border-2 border-edge shadow-(--elev-sticker)"
        aria-hidden="true"
      >
        <Swords className="size-10 text-[#1c2340] dark:text-foreground" strokeWidth={2.2} />
      </span>
      <div>
        <h1 className="font-display text-2xl leading-tight text-balance">
          {t('title', { name: snapshot.hostName })}
        </h1>
        <p className="mt-2 text-ink-soft">
          {localize(snapshot.subjectTitle, locale)}
          {snapshot.topicTitle ? ` · ${localize(snapshot.topicTitle, locale)}` : ''} ·{' '}
          {tc('questionsN', { count: snapshot.questionCount })}
        </p>
      </div>
      {shown.length > 0 ? (
        <div className="flex items-center gap-3">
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
          <span className="font-hand text-lg leading-none text-primary-ink">
            {tc('playersN', { count: snapshot.players.length })}
          </span>
        </div>
      ) : null}
      {snapshot.joinable ? (
        <>
          <Button
            size="xl"
            fullWidth
            leftIcon={<LogIn />}
            loading={busy}
            onClick={async () => {
              setBusy(true);
              await onJoin();
              setBusy(false);
            }}
          >
            {tj('submit')}
          </Button>
          <p className="text-sm text-ink-soft">
            {running ? t('running') : ''}
            {t('noLimit')}
          </p>
        </>
      ) : (
        <p className="rounded-field border-2 border-warning-ink/50 bg-warning-soft px-4 py-3 font-bold text-warning-ink">
          {t('full')}
        </p>
      )}
    </section>
  );
}
