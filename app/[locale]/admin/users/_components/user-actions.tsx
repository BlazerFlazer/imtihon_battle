'use client';

import { Crown, Prohibit, ShieldCheck, X } from '@/components/icons';
import { useTranslations } from 'next-intl';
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
  const t = useTranslations('admin');
  const tc = useTranslations('common');
  const run = (action: () => Promise<ActionResult>) =>
    startTransition(async () => {
      const result = await action();
      if (result.ok) toast.success(result.message ?? t('done'));
      else toast.error(result.error);
    });

  return (
    <div className="flex flex-wrap items-center gap-2">
      <select
        aria-label={t('users.grantLabel', { name })}
        className="min-h-10 rounded-xs border-2 border-input bg-background px-2 text-sm"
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
        {[1, 3, 12].map((months) => (
          <option key={months} value={months}>
            {tc('monthsN', { count: months })}
          </option>
        ))}
      </select>
      {isPro ? (
        <Button
          size="sm"
          variant="ghost"
          leftIcon={<X />}
          disabled={pending}
          onClick={() => {
            if (window.confirm(t('users.revokeConfirm', { name }))) run(() => revokePro(id));
          }}
        >
          {t('users.revoke')}
        </Button>
      ) : null}
      {!isAdmin ? (
        <Button
          size="sm"
          variant={isBanned ? 'secondary' : 'ghost'}
          leftIcon={isBanned ? <ShieldCheck /> : <Prohibit />}
          disabled={pending}
          onClick={() => {
            if (isBanned || window.confirm(t('users.banConfirm', { name }))) {
              run(() => setBanned(id, !isBanned));
            }
          }}
        >
          {isBanned ? t('users.unban') : t('users.ban')}
        </Button>
      ) : (
        <span className="flex items-center gap-1 text-xs font-semibold">
          <Crown className="size-3.5" aria-hidden="true" /> {t('users.admin')}
        </span>
      )}
    </div>
  );
}
