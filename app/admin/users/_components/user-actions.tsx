'use client';

import { Ban, Crown, ShieldCheck, X } from 'lucide-react';
import { useTransition } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import type { ActionResult } from '@/lib/admin/guard';
import { grantPro, revokePro, setBanned } from '../actions';

export function UserActions({
  id,
  name,
  isPro,
  isBanned,
  isAdmin,
}: {
  id: string;
  name: string;
  isPro: boolean;
  isBanned: boolean;
  isAdmin: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const run = (action: () => Promise<ActionResult>) =>
    startTransition(async () => {
      const result = await action();
      if (result.ok) toast.success(result.message ?? 'Bajarildi');
      else toast.error(result.error);
    });

  return (
    <div className="flex flex-wrap items-center gap-2">
      <select
        aria-label={`${name}ga PRO berish`}
        className="min-h-10 rounded-field border border-input bg-card px-2 text-sm"
        defaultValue=""
        disabled={pending}
        onChange={(event) => {
          const months = Number(event.target.value);
          event.target.value = '';
          if (months) run(() => grantPro(id, months));
        }}
      >
        <option value="" disabled>
          + PRO
        </option>
        <option value="1">1 oy</option>
        <option value="3">3 oy</option>
        <option value="12">12 oy</option>
      </select>
      {isPro ? (
        <Button
          size="sm"
          variant="ghost"
          leftIcon={<X />}
          disabled={pending}
          onClick={() => {
            if (window.confirm(`${name}dan PRO olib tashlansinmi?`)) run(() => revokePro(id));
          }}
        >
          PRO olish
        </Button>
      ) : null}
      {!isAdmin ? (
        <Button
          size="sm"
          variant={isBanned ? 'secondary' : 'ghost'}
          leftIcon={isBanned ? <ShieldCheck /> : <Ban />}
          disabled={pending}
          onClick={() => {
            if (isBanned || window.confirm(`${name} bloklansinmi? U saytga kira olmaydi.`)) {
              run(() => setBanned(id, !isBanned));
            }
          }}
        >
          {isBanned ? 'Blokdan chiqarish' : 'Bloklash'}
        </Button>
      ) : (
        <span className="flex items-center gap-1 text-xs font-bold text-primary-ink">
          <Crown className="size-3.5" aria-hidden="true" /> Admin
        </span>
      )}
    </div>
  );
}
