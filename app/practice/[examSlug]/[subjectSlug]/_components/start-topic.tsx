'use client';

import { Lock, Play, Timer } from 'lucide-react';
import type { Route } from 'next';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useId, useState } from 'react';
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
import { useApiFetch } from '@/lib/client/api-context';
import { PRO_HREF } from '@/lib/routes';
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
  const [paywall, setPaywall] = useState(limitReached);

  if (locked) {
    return (
      <Button asChild variant="pro" size="sm" leftIcon={<Lock />}>
        <Link href={PRO_HREF}>PRO bilan ochish</Link>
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
      if (result.resumed) toast('Tugallanmagan testingizni davom ettiramiz.');
      router.push(`/practice/test/${result.attemptId}` as Route);
    } catch (error) {
      if (error instanceof ApiRequestError && error.code === 'DAILY_LIMIT') {
        setPaywall(true);
      } else if (error instanceof ApiRequestError && error.code === 'PRO_REQUIRED') {
        router.push(PRO_HREF);
      } else {
        toast.error(error instanceof ApiRequestError ? error.message : 'Testni boshlab boʻlmadi.');
      }
      setStarting(false);
    }
  }

  return (
    <>
      <Button size="sm" leftIcon={<Play />} onClick={() => setOpen(true)}>
        Boshlash
      </Button>
      <Dialog open={open} onOpenChange={(next) => !starting && setOpen(next)}>
        <DialogContent className={paywall ? 'max-w-lg' : undefined}>
          {paywall ? (
            <>
              <DialogTitle className="sr-only">Kunlik limit tugadi</DialogTitle>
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
                <DialogDescription>
                  {questionCount} ta savol. Har bir javobdan keyin toʻgʻri javob va izohni koʻrasiz.
                </DialogDescription>
              </DialogHeader>
              <div className="mt-5 flex items-center justify-between gap-4 rounded-field bg-muted px-4 py-3">
                <label htmlFor={switchId} className="flex cursor-pointer items-center gap-3">
                  <Timer className="size-5 text-primary" aria-hidden="true" />
                  <span>
                    <span className="block text-sm font-bold">Taymer</span>
                    <span className="block text-xs text-muted-foreground">
                      Har bir savolga {PRACTICE_SECONDS_PER_QUESTION} soniya
                    </span>
                  </span>
                </label>
                <Switch id={switchId} checked={timerEnabled} onCheckedChange={setTimerEnabled} />
              </div>
              <DialogFooter className="mt-6">
                <Button size="lg" fullWidth loading={starting} onClick={() => void start()}>
                  Testni boshlash
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
