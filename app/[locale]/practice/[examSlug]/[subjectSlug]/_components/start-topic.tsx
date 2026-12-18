'use client';

import { Lock, Play, Timer } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { Route } from 'next';
import { Link, useRouter } from '@/i18n/navigation';
import { useId, useRef, useState } from 'react';
import { toast } from 'sonner';
import { DailyLimitPaywall } from '@/components/practice/daily-limit-paywall';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { ApiRequestError } from '@/lib/client/api';
import { morphIntoSheet } from '@/lib/client/sheet-morph';
import { useApiFetch } from '@/lib/client/api-context';
import { PRO_HREF } from '@/lib/routes';
import { useInMiniApp } from '@/lib/tma/mini-app';
import { PRACTICE_SECONDS_PER_QUESTION } from '@/lib/shared/constants';
import type { StartAttemptResponse } from '@/lib/shared/practice';

interface StartTopicProps {
  topicId: string;
  topicTitle: string;
  questionCount: number;
  locked: boolean;
  limitReached: boolean;
  resetsAt: string;
  backHref: Route;
}

export function StartTopic({
  topicId,
  topicTitle,
  questionCount,
  locked,
  limitReached,
  resetsAt,
  backHref,
}: StartTopicProps) {
  const router = useRouter();
  const apiFetch = useApiFetch();
  const switchId = useId();
  const [open, setOpen] = useState(false);
  const [timerEnabled, setTimerEnabled] = useState(false);
  const [starting, setStarting] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const [paywall, setPaywall] = useState(limitReached);
  const t = useTranslations('practice.start');
  const inMiniApp = useInMiniApp();

  if (locked && inMiniApp) {
    // No way to buy inside Telegram: just mark the topic as PRO.
    return (
      <span className="inline-flex items-center gap-1.5 text-sm font-bold text-ink-soft">
        <Lock className="size-4" aria-hidden="true" />
        PRO
      </span>
    );
  }

  if (locked) {
    return (
      <Button asChild variant="pro" size="sm" leftIcon={<Lock />}>
        <Link href={PRO_HREF}>{t('unlock')}</Link>
      </Button>
    );
  }

  async function start() {
    setStarting(true);
    try {
      const result = await apiFetch<StartAttemptResponse>('/api/practice/attempts', {
        method: 'POST',
        body: JSON.stringify({ topicId, timerEnabled }),
      });
      if (result.resumed) toast(t('resumed'));
      // The dialog grows into the test's question sheet.
      morphIntoSheet(dialogRef.current, () => router.push(`/practice/test/${result.attemptId}`));
    } catch (error) {
      if (error instanceof ApiRequestError && error.code === 'DAILY_LIMIT') {
        setPaywall(true);
      } else if (error instanceof ApiRequestError && error.code === 'PRO_REQUIRED' && !inMiniApp) {
        router.push(PRO_HREF);
      } else {
        toast.error(error instanceof ApiRequestError ? error.message : t('failed'));
      }
      setStarting(false);
    }
  }

  return (
    <>
      <Button size="sm" leftIcon={<Play />} onClick={() => setOpen(true)}>
        {t('button')}
      </Button>
      <Dialog open={open} onOpenChange={(next) => !starting && setOpen(next)}>
        <DialogContent ref={dialogRef} className={paywall ? 'max-w-lg' : undefined}>
          {paywall ? (
            <>
              <DialogTitle className="sr-only">{t('limitTitle')}</DialogTitle>
              <DailyLimitPaywall
                resetsAt={resetsAt}
                backHref={backHref}
                onBack={() => setOpen(false)}
                className="py-2"
              />
            </>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle>{topicTitle}</DialogTitle>
                <DialogDescription>{t('description', { count: questionCount })}</DialogDescription>
              </DialogHeader>
              <div className="mt-5 flex items-center justify-between gap-4 rounded-field bg-muted px-4 py-3">
                <label htmlFor={switchId} className="flex cursor-pointer items-center gap-3">
                  <Timer className="size-5 text-primary" aria-hidden="true" />
                  <span>
                    <span className="block text-sm font-bold">{t('timer')}</span>
                    <span className="block text-xs text-muted-foreground">
                      {t('timerHint', { seconds: PRACTICE_SECONDS_PER_QUESTION })}
                    </span>
                  </span>
                </label>
                <Switch id={switchId} checked={timerEnabled} onCheckedChange={setTimerEnabled} />
              </div>
              <DialogFooter className="mt-6">
                <Button size="lg" fullWidth loading={starting} onClick={() => void start()}>
                  {t('begin')}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
