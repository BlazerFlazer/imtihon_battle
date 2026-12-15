'use client';

import { LogIn } from 'lucide-react';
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
  const shown = snapshot.players.slice(0, 6);
  const running = snapshot.status === 'IN_PROGRESS';

  return (
    <section className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-5 py-8 text-center">
      <span
        className="grid size-20 place-items-center rounded-card bg-primary-soft text-[2.5rem] leading-tight"
        aria-hidden="true"
      >
        ⚔️
      </span>
      <div>
        <h1 className="text-2xl font-extrabold text-balance">
          {snapshot.hostName} sizni battlega chaqirmoqda
        </h1>
        <p className="mt-1 text-muted-foreground">
          {localize(snapshot.subjectTitle, locale)}
          {snapshot.topicTitle ? ` · ${localize(snapshot.topicTitle, locale)}` : ''} ·{' '}
          {snapshot.questionCount} ta savol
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
          <span className="text-sm font-bold text-muted-foreground">
            {snapshot.players.length} ta oʻyinchi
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
            Qoʻshilish
          </Button>
          <p className="text-sm text-muted-foreground">
            {running ? 'Oʻyin allaqachon boshlangan: keyingi savoldan qoʻshilasiz. ' : ''}
            Battlelar kunlik savol limitini sarflamaydi.
          </p>
        </>
      ) : (
        <p className="rounded-field bg-warning-soft px-4 py-3 font-bold text-warning-ink">
          Xonada boʻsh joy qolmadi.
        </p>
      )}
    </section>
  );
}
