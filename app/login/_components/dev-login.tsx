'use client';

import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { toast } from 'sonner';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { apiFetch, ApiRequestError } from '@/lib/client/api';
import { cn } from '@/lib/utils';

export interface DevLoginUser {
  telegramId: string;
  name: string;
  photoUrl: string | null;
  role: 'STUDENT' | 'ADMIN';
  isPro: boolean;
  level: number;
}

export function DevLogin({ users, next }: { users: DevLoginUser[]; next: string }) {
  const router = useRouter();
  const [pending, setPending] = useState<string | null>(null);

  async function signIn(telegramId: string) {
    setPending(telegramId);
    try {
      await apiFetch('/api/auth/dev-login', {
        method: 'POST',
        body: JSON.stringify({ telegramId }),
      });
      router.replace(next as Route);
      router.refresh();
    } catch (error) {
      toast.error(error instanceof ApiRequestError ? error.message : 'Kirib boʻlmadi.');
      setPending(null);
    }
  }

  if (users.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Bazada foydalanuvchi yoʻq. Avval <code className="font-mono">pnpm db:seed</code> ni ishga
        tushiring.
      </p>
    );
  }

  return (
    <ul className="grid grid-cols-1 gap-2">
      {users.map((user) => (
        <li key={user.telegramId}>
          <button
            type="button"
            disabled={pending !== null}
            onClick={() => void signIn(user.telegramId)}
            className={cn(
              'flex w-full cursor-pointer items-center gap-3 rounded-field border border-border bg-card px-3 py-2.5 text-left transition-colors duration-150',
              'hover:border-border-strong hover:bg-muted focus-visible:outline-3 focus-visible:outline-ring focus-visible:outline-solid',
              'disabled:cursor-not-allowed disabled:opacity-60',
            )}
          >
            <Avatar name={user.name} src={user.photoUrl} size="sm" pro={user.isPro} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-bold">{user.name}</span>
              <span className="block text-xs text-muted-foreground">
                {pending === user.telegramId ? 'Kirilmoqda…' : `Daraja ${user.level}`}
              </span>
            </span>
            {user.role === 'ADMIN' ? <Badge variant="warning">Admin</Badge> : null}
            {user.isPro ? <Badge variant="pro">PRO</Badge> : null}
          </button>
        </li>
      ))}
    </ul>
  );
}
