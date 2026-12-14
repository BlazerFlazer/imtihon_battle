'use client';

import { RotateCw, Send, Swords } from 'lucide-react';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Skeleton } from '@/components/ui/skeleton';
import { formatNumber } from '@/lib/shared/format';
import { useTmaSession } from '@/lib/tma/session';

const ROOM_PREFIX = 'room_';

export function TmaHome({ miniAppUrl }: { miniAppUrl: string | null }) {
  const { status, retry } = useTmaSession();

  if (status.state === 'loading') {
    return (
      <div className="flex flex-col gap-4" aria-busy="true" aria-label="Yuklanmoqda">
        <div className="flex items-center gap-4">
          <Skeleton className="size-16 rounded-full" />
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-6 w-40" />
            <Skeleton className="h-4 w-24" />
          </div>
        </div>
        <Skeleton className="h-24 w-full rounded-card" />
      </div>
    );
  }

  if (status.state === 'outside-telegram') {
    return (
      <EmptyState
        art="📱"
        title="Bu sahifa Telegram ichida ochiladi"
        description="Mini App botimiz orqali ishlaydi. Brauzerda esa saytdan foydalaning."
        action={
          <div className="flex flex-col gap-2 sm:flex-row">
            {miniAppUrl ? (
              <Button asChild>
                <a href={miniAppUrl}>
                  <Send />
                  Telegramda ochish
                </a>
              </Button>
            ) : null}
            <Button asChild variant="outline">
              <a href="/login">Saytga kirish</a>
            </Button>
          </div>
        }
      />
    );
  }

  if (status.state === 'error') {
    return (
      <EmptyState
        art="🔒"
        title="Kirib boʻlmadi"
        description={status.message}
        action={
          <Button onClick={retry}>
            <RotateCw />
            Qayta urinish
          </Button>
        }
      />
    );
  }

  const { user, startParam } = status;
  const fullName = [user.firstName, user.lastName].filter(Boolean).join(' ');
  const roomCode = startParam?.startsWith(ROOM_PREFIX)
    ? startParam.slice(ROOM_PREFIX.length)
    : null;

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-4">
        <Avatar name={fullName} src={user.photoUrl} size="lg" pro={user.isPro} />
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-extrabold">Salom, {user.firstName}!</h1>
          <div className="mt-1 flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Daraja {user.level}</span>
            {user.isPro ? <Badge variant="pro">PRO</Badge> : null}
          </div>
        </div>
      </div>

      <Card className="grid grid-cols-2 gap-4 p-5">
        <div>
          <p className="text-2xl font-extrabold tabular-nums">{formatNumber(user.xp)}</p>
          <p className="text-sm text-muted-foreground">XP</p>
        </div>
        <div>
          <p className="text-2xl font-extrabold tabular-nums">{user.streak} kun</p>
          <p className="text-sm text-muted-foreground">Seriya</p>
        </div>
      </Card>

      {roomCode ? (
        <Card className="flex items-center gap-3 p-5">
          <Swords className="size-6 shrink-0 text-primary" aria-hidden="true" />
          <p className="text-sm">
            Sizni <span className="font-mono font-bold">{roomCode}</span> battle xonasiga taklif
            qilishdi. Battlelar tez orada ishga tushadi.
          </p>
        </Card>
      ) : null}
    </div>
  );
}
