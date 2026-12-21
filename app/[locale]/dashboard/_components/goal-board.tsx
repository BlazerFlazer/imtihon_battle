'use client';

import { useRouter } from '@/i18n/navigation';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { GoalBar } from '@/components/goal-bar';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { PickerWheel } from '@/components/ui/picker-wheel';
import { toast } from '@/components/ui/toaster';
import { useApiFetch } from '@/lib/client/api-context';
import { useHaptics } from '@/lib/haptics/context';
import { DAILY_GOAL_MAX, DAILY_GOAL_MIN } from '@/lib/shared/constants';
import type { DailyGoalView } from '@/lib/shared/habits';

const GOALS = Array.from(
  { length: Math.floor((DAILY_GOAL_MAX - DAILY_GOAL_MIN) / 5) + 1 },
  (_, index) => DAILY_GOAL_MIN + index * 5,
);
const BURST_KEY = 'ib-goal-burst';
/** "Yana 2 ta savol!" from this many questions left. */
const ALMOST = 3;

/**
 * The daily goal in questions (tests and battles both count). Nearly there, it says how many
 * are left; reached, the bar flashes once into a drawn check (once per day per browser).
 */
export function GoalBoard({ goal, today }: { goal: DailyGoalView; today: string }) {
  const t = useTranslations('dashboard');
  const router = useRouter();
  const api = useApiFetch();
  const haptics = useHaptics();
  const [open, setOpen] = useState(false);
  const [pick, setPick] = useState(goal.target);
  const [saving, setSaving] = useState(false);
  const [burst, setBurst] = useState(false);
  const left = Math.max(0, goal.target - goal.progress);

  useEffect(() => {
    if (!goal.reached || localStorage.getItem(BURST_KEY) === today) return;
    localStorage.setItem(BURST_KEY, today);
    setBurst(true);
    haptics.notify('success');
  }, [goal.reached, today, haptics]);

  const save = async () => {
    setSaving(true);
    try {
      await api('/api/me/settings', {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ dailyGoal: pick }),
      });
      // A goal already reached today stays as it is; the new one starts tomorrow.
      toast.success(t(goal.reached ? 'goalSavedTomorrow' : 'goalSaved', { count: pick }));
      setOpen(false);
      router.refresh();
    } catch {
      toast.error(t('goalFailed'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <p className="text-sm text-ink-soft">{t('goalTitle')}</p>
      <p className="data text-5xl leading-none font-semibold lg:text-6xl">
        {Math.min(goal.progress, goal.target)}
        <span className="text-2xl text-ink-soft lg:text-3xl">/{goal.target}</span>
      </p>
      {goal.reached ? (
        <div className="flex items-center gap-3">
          <div
            className={burst ? 'goal-burst flex-1' : 'flex-1'}
            role="progressbar"
            aria-label={t('goalReached')}
            aria-valuemin={0}
            aria-valuemax={goal.target}
            aria-valuenow={goal.target}
          >
            <div className="h-3 rounded-xs border border-border-strong bg-lime" />
          </div>
          <svg viewBox="0 0 24 24" className="size-7 shrink-0" aria-hidden="true">
            <rect
              x="1"
              y="1"
              width="22"
              height="22"
              rx="2"
              className="fill-lime stroke-current"
              strokeWidth="2"
            />
            <path
              d="M6 12.5 L10.5 17 L18 8"
              fill="none"
              strokeWidth="2.5"
              className={burst ? 'draw-check stroke-forest' : 'stroke-forest'}
              style={{ ['--draw-delay' as string]: '300ms' }}
            />
          </svg>
        </div>
      ) : (
        <GoalBar
          value={goal.progress}
          max={goal.target}
          label={t('goalProgress', { progress: goal.progress, target: goal.target })}
        />
      )}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p
          className={left > 0 && left <= ALMOST ? 'text-sm font-semibold' : 'text-sm text-ink-soft'}
        >
          {goal.reached
            ? t('goalReached')
            : left <= ALMOST
              ? t('goalLeft', { count: left })
              : t('goalProgress', { progress: goal.progress, target: goal.target })}
        </p>
        <Dialog
          open={open}
          onOpenChange={(next) => {
            setOpen(next);
            if (next) setPick(GOALS.includes(goal.target) ? goal.target : GOALS[1]!);
          }}
        >
          <DialogTrigger asChild>
            <button
              type="button"
              className="min-h-9 cursor-pointer rounded-xs text-sm font-semibold underline underline-offset-4 hover:no-underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
            >
              {t('goalChange')}
            </button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-sm">
            <DialogHeader>
              <DialogTitle>{t('goalTitle')}</DialogTitle>
              <DialogDescription>{t('goalDialogText')}</DialogDescription>
            </DialogHeader>
            <div className="flex justify-center py-2">
              <PickerWheel values={GOALS} value={pick} onChange={setPick} label={t('goalPicker')} />
            </div>
            <DialogFooter>
              <Button onClick={save} loading={saving} fullWidth>
                {t('goalSave')}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
