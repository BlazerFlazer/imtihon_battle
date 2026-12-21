'use client';

import { useRouter } from '@/i18n/navigation';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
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
import { Switch } from '@/components/ui/switch';
import { toast } from '@/components/ui/toaster';
import { useApiFetch } from '@/lib/client/api-context';
import { applyTheme, type ThemeChoice } from '@/lib/client/theme';
import { DAILY_GOAL_MAX, DAILY_GOAL_MIN } from '@/lib/shared/constants';
import { useInMiniApp } from '@/lib/tma/mini-app';
import { cn } from '@/lib/utils';

interface Settings {
  dailyGoal: number;
  theme: ThemeChoice;
  notifyDailyQuestion: boolean;
  notifyStreakReminder: boolean;
}

const THEMES: { value: ThemeChoice; label: 'themeSystem' | 'themeLight' | 'themeDark' }[] = [
  { value: 'SYSTEM', label: 'themeSystem' },
  { value: 'LIGHT', label: 'themeLight' },
  { value: 'DARK', label: 'themeDark' },
];

const GOALS = Array.from(
  { length: Math.floor((DAILY_GOAL_MAX - DAILY_GOAL_MIN) / 5) + 1 },
  (_, index) => DAILY_GOAL_MIN + index * 5,
);

const rowClass = 'flex min-h-16 items-center justify-between gap-4 border-b border-border py-3';

/**
 * Useful things are on by default (bot reminders, the system theme); each is one switch away.
 * A change shows at once and is saved; if saving fails it is put back.
 */
export function SettingsPanel({ initial }: { initial: Settings }) {
  const t = useTranslations('profile');
  const td = useTranslations('dashboard');
  const api = useApiFetch();
  const router = useRouter();
  const inMiniApp = useInMiniApp();
  const [settings, setSettings] = useState(initial);
  const [goalOpen, setGoalOpen] = useState(false);
  const [goalPick, setGoalPick] = useState(initial.dailyGoal);

  const save = async (patch: Partial<Settings>) => {
    const before = settings;
    setSettings({ ...settings, ...patch });
    if (patch.theme) applyTheme(patch.theme);
    try {
      await api('/api/me/settings', {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(patch),
      });
      toast.success(t('saved'));
      if (patch.dailyGoal) router.refresh();
    } catch {
      setSettings(before);
      if (patch.theme) applyTheme(before.theme);
      toast.error(t('saveFailed'));
    }
  };

  return (
    <div className="mt-4 max-w-2xl border-t border-border">
      <label className={cn(rowClass, 'cursor-pointer')}>
        <span>
          <span className="block font-semibold">{t('setDaily')}</span>
          <span className="block text-sm text-ink-soft">{t('setDailyHint')}</span>
        </span>
        <Switch
          checked={settings.notifyDailyQuestion}
          onCheckedChange={(value) => save({ notifyDailyQuestion: value })}
        />
      </label>
      <label className={cn(rowClass, 'cursor-pointer')}>
        <span>
          <span className="block font-semibold">{t('setStreak')}</span>
          <span className="block text-sm text-ink-soft">{t('setStreakHint')}</span>
        </span>
        <Switch
          checked={settings.notifyStreakReminder}
          onCheckedChange={(value) => save({ notifyStreakReminder: value })}
        />
      </label>

      <div className={rowClass}>
        <span className="font-semibold">{t('setGoal')}</span>
        <Dialog
          open={goalOpen}
          onOpenChange={(open) => {
            setGoalOpen(open);
            if (open) setGoalPick(GOALS.includes(settings.dailyGoal) ? settings.dailyGoal : 10);
          }}
        >
          <DialogTrigger asChild>
            <Button variant="secondary" size="sm">
              {t('setGoalValue', { count: settings.dailyGoal })}
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-sm">
            <DialogHeader>
              <DialogTitle>{td('goalTitle')}</DialogTitle>
              <DialogDescription>{td('goalDialogText')}</DialogDescription>
            </DialogHeader>
            <div className="flex justify-center py-2">
              <PickerWheel
                values={GOALS}
                value={goalPick}
                onChange={setGoalPick}
                label={td('goalPicker')}
              />
            </div>
            <DialogFooter>
              <Button
                fullWidth
                onClick={() => {
                  setGoalOpen(false);
                  void save({ dailyGoal: goalPick });
                }}
              >
                {td('goalSave')}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* In the Mini App, Telegram's own theme decides. */}
      {!inMiniApp ? (
        <div className={cn(rowClass, 'flex-wrap')}>
          <span id="theme-label" className="font-semibold">
            {t('setTheme')}
          </span>
          <div
            role="radiogroup"
            aria-labelledby="theme-label"
            className="flex rounded-xs border-2 border-border-strong"
          >
            {THEMES.map((theme) => {
              const checked = settings.theme === theme.value;
              return (
                <button
                  key={theme.value}
                  type="button"
                  role="radio"
                  aria-checked={checked}
                  onClick={() => !checked && save({ theme: theme.value })}
                  className={cn(
                    'min-h-10 cursor-pointer px-3 text-sm font-semibold transition-colors duration-100 not-first:border-l-2 not-first:border-border-strong',
                    'focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-ring focus-visible:outline-solid',
                    checked ? 'bg-lime text-forest' : 'hover:bg-surface-2',
                  )}
                >
                  {t(theme.label)}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
