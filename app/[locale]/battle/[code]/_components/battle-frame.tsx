import { Users, WifiOff, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import type { ConnectionState } from '@/lib/client/battle/use-battle';
import { formatBattleCode } from '@/lib/shared/battle';

/** Focused layout for a running battle: no sidebar, just the room and a way out. */
export function BattleFrame({
  code,
  playerCount,
  connection,
  children,
}: {
  code: string;
  playerCount: number;
  connection: ConnectionState;
  children: ReactNode;
}) {
  const t = useTranslations('battle');
  const tc = useTranslations('common');
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 border-b-2 border-edge bg-background/90 backdrop-blur-md">
        {/* A thin strip of the battle heat map along the top edge. */}
        <span aria-hidden="true" className="animate-thermal bg-thermal block h-1.5" />
        <div className="mx-auto flex h-16 w-full max-w-3xl items-center gap-3 px-4">
          <Button asChild variant="ghost" size="icon" aria-label={t('exit')}>
            <Link href={'/battle'}>
              <X />
            </Link>
          </Button>
          <p className="min-w-0 flex-1 truncate font-display">
            {t('metaTitle')}{' '}
            <span className="text-ink-soft tabular-nums">{formatBattleCode(code)}</span>
          </p>
          <span
            className="inline-flex h-9 items-center gap-1.5 rounded-[6px] border-2 border-edge bg-card px-3 text-sm font-bold tabular-nums"
            aria-label={tc('playersN', { count: playerCount })}
          >
            <Users className="size-4" aria-hidden="true" />
            {playerCount}
          </span>
        </div>
        {connection === 'reconnecting' ? (
          <p
            role="status"
            className="flex items-center justify-center gap-2 border-t-2 border-dashed border-warning-ink/40 bg-warning-soft px-4 py-1.5 text-sm font-bold text-warning-ink"
          >
            <WifiOff className="size-4" aria-hidden="true" />
            {t('reconnecting')}
          </p>
        ) : null}
      </header>
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 pt-6 pb-10">
        {children}
      </main>
    </div>
  );
}
