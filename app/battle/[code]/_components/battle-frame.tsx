import { Users, WifiOff, X } from 'lucide-react';
import type { Route } from 'next';
import Link from 'next/link';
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
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-3xl items-center gap-3 px-4">
          <Button asChild variant="ghost" size="icon" aria-label="Battledan chiqish">
            <Link href={'/battle' as Route}>
              <X />
            </Link>
          </Button>
          <p className="min-w-0 flex-1 truncate font-extrabold">
            Battle{' '}
            <span className="text-muted-foreground tabular-nums">{formatBattleCode(code)}</span>
          </p>
          <span
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-muted px-3 text-sm font-bold tabular-nums"
            aria-label={`${playerCount} ta oʻyinchi`}
          >
            <Users className="size-4" aria-hidden="true" />
            {playerCount}
          </span>
        </div>
        {connection === 'reconnecting' ? (
          <p
            role="status"
            className="flex items-center justify-center gap-2 bg-warning-soft px-4 py-1.5 text-sm font-bold text-warning-ink"
          >
            <WifiOff className="size-4" aria-hidden="true" />
            Aloqa uzildi, qayta ulanmoqda…
          </p>
        ) : null}
      </header>
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 pt-6 pb-10">
        {children}
      </main>
    </div>
  );
}
