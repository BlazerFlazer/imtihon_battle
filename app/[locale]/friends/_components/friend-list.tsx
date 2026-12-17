'use client';

import { Flame, UserMinus } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { toast } from 'sonner';
import { Avatar } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from '@/components/ui/dialog';
import { ApiRequestError } from '@/lib/client/api';
import { useApiFetch } from '@/lib/client/api-context';
import { formatNumber } from '@/lib/shared/format';
import type { FriendView } from '@/lib/shared/ranking';

export function FriendList({ initial }: { initial: FriendView[] }) {
  const apiFetch = useApiFetch();
  const [friends, setFriends] = useState(initial);
  const [removing, setRemoving] = useState<FriendView | null>(null);
  const [busy, setBusy] = useState(false);
  const t = useTranslations('friends');
  const tc = useTranslations('common');
  const locale = useLocale();

  const remove = async () => {
    if (!removing) return;
    setBusy(true);
    try {
      await apiFetch(`/api/friends/${removing.userId}`, { method: 'DELETE' });
      setFriends((list) => list.filter((friend) => friend.userId !== removing.userId));
      toast.success(t('removed', { name: removing.name }));
      setRemoving(null);
    } catch (error) {
      toast.error(error instanceof ApiRequestError ? error.message : t('removeFailed'));
    } finally {
      setBusy(false);
    }
  };

  if (friends.length === 0) {
    return (
      <p className="rounded-card border-2 border-dashed border-border-strong/40 p-6 text-center font-hand text-xl leading-snug text-primary-ink">
        {t('empty')}
      </p>
    );
  }

  return (
    <>
      <ul className="flex flex-col rounded-card border border-border bg-card shadow-md">
        {friends.map((friend) => (
          <li
            key={friend.userId}
            className="flex min-h-16 items-center gap-3 border-b border-dashed border-border px-4 py-2 last:border-b-0"
          >
            <Avatar name={friend.name} src={friend.photoUrl} pro={friend.isPro} />
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-2 font-bold">
                <span className="truncate">{friend.name}</span>
                {friend.isPro ? <Badge variant="pro">PRO</Badge> : null}
              </p>
              <p className="flex flex-wrap items-center gap-x-3 text-sm text-ink-soft">
                <span>{tc('levelN', { level: friend.level })}</span>
                <span>{t('weekXp', { xp: formatNumber(friend.weeklyXp, locale) })}</span>
                {friend.streak > 0 ? (
                  <span className="flex items-center gap-0.5">
                    <Flame className="size-4 text-warning-ink" aria-hidden="true" />
                    {tc('days', { count: friend.streak })}
                  </span>
                ) : null}
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              aria-label={t('removeLabel', { name: friend.name })}
              onClick={() => setRemoving(friend)}
            >
              <UserMinus />
            </Button>
          </li>
        ))}
      </ul>

      <Dialog
        open={removing !== null}
        onOpenChange={(open) => (!open ? setRemoving(null) : undefined)}
      >
        <DialogContent>
          <DialogTitle className="pr-10">
            {t('removeTitle', { name: removing?.name ?? '' })}
          </DialogTitle>
          <DialogDescription className="mt-2 text-ink-soft">{t('removeText')}</DialogDescription>
          <DialogFooter className="mt-6">
            <DialogClose asChild>
              <Button variant="secondary">{tc('cancel')}</Button>
            </DialogClose>
            <Button variant="destructive" loading={busy} onClick={() => void remove()}>
              {t('remove')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
