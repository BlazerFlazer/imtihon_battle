'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Check } from '@/components/icons';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { ApiRequestError } from '@/lib/client/api';
import { useApiFetch } from '@/lib/client/api-context';
import type { OpponentView } from '@/lib/shared/ranking';

const VISIBLE = 6;

/** One tap to befriend the people you just played with; feeds the friends ranking. */
export function AddOpponents({ code }: { code: string }) {
  const apiFetch = useApiFetch();
  const [opponents, setOpponents] = useState<OpponentView[] | null>(null);
  const [pending, setPending] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);
  const t = useTranslations('battle.opponents');

  useEffect(() => {
    let cancelled = false;
    apiFetch<{ opponents: OpponentView[] }>(`/api/battle/${code}/opponents`)
      .then(({ opponents: list }) => {
        if (!cancelled) setOpponents(list);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [apiFetch, code]);

  if (!opponents || opponents.length === 0) return null;

  const add = async (userId: string) => {
    setPending(userId);
    try {
      await apiFetch('/api/friends', { method: 'POST', body: JSON.stringify({ userId }) });
      setOpponents((list) =>
        (list ?? []).map((item) => (item.userId === userId ? { ...item, isFriend: true } : item)),
      );
    } catch (error) {
      toast.error(error instanceof ApiRequestError ? error.message : t('failed'));
    } finally {
      setPending(null);
    }
  };

  const shown = expanded ? opponents : opponents.slice(0, VISIBLE);

  return (
    <section aria-labelledby="opponents-title" className="rounded-sm bg-background p-5 sm:p-8">
      <h2 id="opponents-title" className="title text-2xl">
        {t('title')}
      </h2>
      <p className="mt-1 text-ink-soft">{t('text')}</p>
      <ul className="mt-4 flex flex-col border-t border-border">
        {shown.map((opponent) => (
          <li
            key={opponent.userId}
            className="flex min-h-16 items-center gap-3 border-b border-border"
          >
            <Avatar name={opponent.name} src={opponent.photoUrl} size="sm" />
            <span className="min-w-0 flex-1 truncate font-semibold">{opponent.name}</span>
            {opponent.isFriend ? (
              <span className="flex items-center gap-1 text-sm font-semibold text-lime">
                <Check className="size-4" />
                {t('friend')}
              </span>
            ) : (
              <Button
                size="sm"
                variant="secondary"
                loading={pending === opponent.userId}
                disabled={pending !== null}
                onClick={() => void add(opponent.userId)}
                aria-label={t('addLabel', { name: opponent.name })}
              >
                {t('add')}
              </Button>
            )}
          </li>
        ))}
      </ul>
      {opponents.length > VISIBLE && !expanded ? (
        <Button variant="ghost" size="sm" className="mt-2" onClick={() => setExpanded(true)}>
          {t('more', { count: opponents.length - VISIBLE })}
        </Button>
      ) : null}
    </section>
  );
}
