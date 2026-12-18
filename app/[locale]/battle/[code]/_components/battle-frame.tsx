import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import type { ReactNode } from 'react';
import { Users, WifiSlash, X } from '@/components/icons';
import { Button } from '@/components/ui/button';
import type { ConnectionState } from '@/lib/client/battle/use-battle';
import { formatBattleCode } from '@/lib/shared/battle';
import { cn } from '@/lib/utils';

/**
 * Focused layout for a battle: no sidebar, just the room and a way out. A forest screen; while
 * questions are running, and on the winner's results, the page takes the brand gradient: the one
 * place it is used in the app.
 */
export function BattleFrame({
  code,
  playerCount,
  connection,
  stage = 'calm',
  children,
}: {
  code: string;
  playerCount: number;
  connection: ConnectionState;
  stage?: 'calm' | 'live';
  children: ReactNode;
}) {
  const t = useTranslations('battle');
  const tc = useTranslations('common');
  return (
    <div
      className={cn(
        'dark flex min-h-dvh flex-col text-foreground',
        stage === 'live' ? 'bg-arena' : 'bg-background',
      )}
    >
      <header className="sticky top-0 z-30 border-b border-border bg-background">
        <div className="mx-auto flex h-16 w-full max-w-3xl items-center gap-4 px-4">
          <Button asChild variant="ghost" size="icon" aria-label={t('exit')} className="-ml-3">
            <Link href={'/battle'}>
              <X />
            </Link>
          </Button>
          <p className="flex min-w-0 flex-1 items-baseline gap-3 truncate">
            <span className="title text-xl">{t('metaTitle')}</span>
            <span className="data text-lime">{formatBattleCode(code)}</span>
          </p>
          <span
            className="inline-flex h-10 items-center gap-2 rounded-xs border-2 border-input px-3 data text-sm font-semibold"
            aria-label={tc('playersN', { count: playerCount })}
          >
            <Users className="size-4" />
            {playerCount}
          </span>
        </div>
        {connection === 'reconnecting' ? (
          <p
            role="status"
            className="flex items-center justify-center gap-2 bg-lime px-4 py-2 text-sm font-semibold text-forest"
          >
            <WifiSlash className="size-4" />
            {t('reconnecting')}
          </p>
        ) : null}
      </header>
      <main
        id="main"
        tabIndex={-1}
        className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 pt-6 pb-10"
      >
        {children}
      </main>
    </div>
  );
}
