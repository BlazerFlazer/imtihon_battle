'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useCallback, useEffect, useRef, useState } from 'react';
import { BadgeIcon } from '@/components/badge-icon';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { useApiFetch } from '@/lib/client/api-context';
import { burstConfetti } from '@/lib/client/confetti';
import { localize } from '@/lib/shared/localized';
import type { BadgeView } from '@/lib/shared/ranking';

/** Fired after an action that may have earned a badge (a finished test, a battle). */
export const BADGE_CHECK_EVENT = 'ib:badge-check';

export function requestBadgeCheck() {
  window.dispatchEvent(new Event(BADGE_CHECK_EVENT));
}

/**
 * Shows each newly earned badge once, whichever screen earned it. Mounted in signed-in layouts;
 * checks on mount and whenever a screen asks.
 */
export function BadgeCelebration() {
  const locale = useLocale();
  const t = useTranslations('common.badge');
  const apiFetch = useApiFetch();
  const [queue, setQueue] = useState<BadgeView[]>([]);
  const shownRef = useRef(new Set<string>());

  const check = useCallback(async () => {
    try {
      const { badges } = await apiFetch<{ badges: BadgeView[] }>('/api/me/badges');
      const fresh = badges.filter((badge) => !shownRef.current.has(badge.code));
      if (fresh.length === 0) return;
      fresh.forEach((badge) => shownRef.current.add(badge.code));
      setQueue((current) => [...current, ...fresh]);
    } catch {
      // Not important enough to bother the user with an error.
    }
  }, [apiFetch]);

  useEffect(() => {
    void check();
    const onCheck = () => void check();
    window.addEventListener(BADGE_CHECK_EVENT, onCheck);
    return () => window.removeEventListener(BADGE_CHECK_EVENT, onCheck);
  }, [check]);

  const badgeRef = useRef<HTMLDivElement>(null);
  const current = queue[0];
  const currentCode = current?.code;

  useEffect(() => {
    if (!currentCode) return;
    // Out of the badge, once the dialog has opened around it.
    const timer = setTimeout(() => void burstConfetti(badgeRef.current), 220);
    // Seen as soon as it is on screen: closing the tab must not replay it forever.
    void apiFetch('/api/me/badges', {
      method: 'POST',
      body: JSON.stringify({ codes: [currentCode] }),
    }).catch(() => undefined);
    return () => clearTimeout(timer);
  }, [currentCode, apiFetch]);

  const next = () => setQueue((items) => items.slice(1));

  return (
    <Dialog open={current !== undefined} onOpenChange={(open) => (!open ? next() : undefined)}>
      {current ? (
        <DialogContent className="text-center">
          <div ref={badgeRef} className="flex justify-center pt-2">
            <BadgeIcon code={current.code} size="lg" className="animate-pop-in" />
          </div>
          <p className="mt-5 text-sm font-bold text-primary-ink">{t('new')}</p>
          <DialogTitle className="mt-1 text-2xl font-extrabold text-balance">
            {localize(current.title, locale)}
          </DialogTitle>
          <DialogDescription className="mt-2 text-base text-muted-foreground">
            {localize(current.description, locale)}
          </DialogDescription>
          <Button className="mt-6 w-full" size="lg" onClick={next}>
            {queue.length > 1 ? t('next') : t('great')}
          </Button>
        </DialogContent>
      ) : null}
    </Dialog>
  );
}
