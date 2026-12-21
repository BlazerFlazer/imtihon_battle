'use client';

import { useTranslations } from 'next-intl';
import { Check } from '@/components/icons';
import { Avatar } from '@/components/ui/avatar';
import type { BattlePlayerView } from '@/lib/shared/battle';
import { cn } from '@/lib/utils';

const SHOWN = 12;

/**
 * Who has answered, live: a check mark lands on a player's avatar the moment their answer
 * reaches the server. Only that they answered, never what. Answered players move to the front.
 */
export function AnsweredStrip({
  players,
  answered,
}: {
  players: BattlePlayerView[];
  answered: ReadonlySet<string>;
}) {
  const t = useTranslations('battle.round');
  const ordered = [...players].sort(
    (a, b) => Number(answered.has(b.userId)) - Number(answered.has(a.userId)),
  );
  const shown = ordered.slice(0, SHOWN);
  const hidden = ordered.length - shown.length;
  return (
    <ul aria-label={t('whoAnswered')} className="mt-3 flex flex-wrap items-center gap-1.5">
      {shown.map((player) => {
        const done = answered.has(player.userId);
        return (
          <li
            key={player.userId}
            className="relative"
            aria-label={t(done ? 'playerAnswered' : 'playerWaiting', { name: player.name })}
          >
            <Avatar
              name={player.name}
              src={player.photoUrl}
              size="sm"
              className={cn('transition-opacity duration-150', !done && 'opacity-55')}
            />
            {done ? (
              <span
                aria-hidden="true"
                className="check-pop absolute -right-1 -bottom-1 grid size-4 place-items-center rounded-[3px] border border-forest bg-lime text-forest"
              >
                <Check className="size-3" />
              </span>
            ) : null}
          </li>
        );
      })}
      {hidden > 0 ? <li className="data text-sm font-semibold text-ink-soft">+{hidden}</li> : null}
    </ul>
  );
}
