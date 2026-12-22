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
import { playSound, setSoundPreference } from '@/lib/client/sound';
import { applyTheme, type ThemeChoice } from '@/lib/client/theme';
import {
  AVATAR_FRAMES,
  DAILY_GOAL_MAX,
  DAILY_GOAL_MIN,
  type AvatarFrame,
} from '@/lib/shared/constants';
import { useInMiniApp } from '@/lib/tma/mini-app';
import { cn } from '@/lib/utils';

interface Settings {
  dailyGoal: number;
  theme: ThemeChoice;
  notifyDailyQuestion: boolean;
  notifyStreakReminder: boolean;
  notifyRating: boolean;
  soundEnabled: boolean;
  /** The chosen title's key ("QUICK", "SUBJECT_WARRIOR:<subjectId>"). */
  titleCode: string | null;
  avatarFrame: string | null;
}

const FRAME_SWATCH: Record<AvatarFrame, string> = {
  forest: 'bg-forest',
  lime: 'bg-lime',
  fuchsia: 'bg-fuchsia',
  ink: 'bg-ink',
};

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
export function SettingsPanel({
  initial,
  titles,
}: {
  initial: Settings;
  /** Titles the player has earned, already named in the page language. */
  titles: { key: string; name: string }[];
}) {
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
    if (patch.soundEnabled !== undefined) setSoundPreference(patch.soundEnabled);
    // The API takes the title as titleKey: only an earned one is accepted.
    const { titleCode, ...rest } = patch;
    const body = titleCode !== undefined ? { ...rest, titleKey: titleCode } : rest;
    try {
      await api('/api/me/settings', {
        method: 'PATCH',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      });
      toast.success(t('saved'));
      if (patch.dailyGoal || titleCode !== undefined || patch.avatarFrame !== undefined) {
        router.refresh();
      }
    } catch {
      setSettings(before);
      if (patch.theme) applyTheme(before.theme);
      if (patch.soundEnabled !== undefined) setSoundPreference(before.soundEnabled);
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
      <label className={cn(rowClass, 'cursor-pointer')}>
        <span>
          <span className="block font-semibold">{t('setSound')}</span>
          <span className="block text-sm text-ink-soft">{t('setSoundHint')}</span>
        </span>
        <Switch
          checked={settings.soundEnabled}
          onCheckedChange={(value) => {
            void save({ soundEnabled: value });
            // Turning it on plays one sound, so the player hears what they chose.
            if (value) playSound('correct');
          }}
        />
      </label>
      <label className={cn(rowClass, 'cursor-pointer')}>
        <span>
          <span className="block font-semibold">{t('setRating')}</span>
          <span className="block text-sm text-ink-soft">{t('setRatingHint')}</span>
        </span>
        <Switch
          checked={settings.notifyRating}
          onCheckedChange={(value) => save({ notifyRating: value })}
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

      <div className={cn(rowClass, 'flex-col items-start')}>
        <div>
          <p id="title-label" className="font-semibold">
            {t('setTitle')}
          </p>
          <p className="text-sm text-ink-soft">
            {titles.length ? t('setTitleHint') : t('titlesEmpty')}
          </p>
        </div>
        {titles.length ? (
          <div role="radiogroup" aria-labelledby="title-label" className="flex flex-wrap gap-2">
            {[{ key: null, name: t('titleNone') }, ...titles].map((title) => {
              const checked = settings.titleCode === title.key;
              return (
                <button
                  key={title.key ?? 'none'}
                  type="button"
                  role="radio"
                  aria-checked={checked}
                  onClick={() => !checked && save({ titleCode: title.key })}
                  className={cn(
                    'min-h-10 cursor-pointer rounded-xs border-2 border-border-strong px-3 text-sm font-semibold transition-colors duration-100',
                    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
                    checked ? 'bg-lime text-forest' : 'hover:bg-surface-2',
                  )}
                >
                  {title.name}
                </button>
              );
            })}
          </div>
        ) : null}
      </div>

      <div className={cn(rowClass, 'flex-wrap')}>
        <span id="frame-label" className="font-semibold">
          {t('setFrame')}
        </span>
        <div role="radiogroup" aria-labelledby="frame-label" className="flex gap-2">
          {[null, ...AVATAR_FRAMES].map((frame) => {
            const checked = settings.avatarFrame === frame;
            const label = frame ? t(`frame_${frame}`) : t('frameNone');
            return (
              <button
                key={frame ?? 'none'}
                type="button"
                role="radio"
                aria-checked={checked}
                aria-label={label}
                title={label}
                onClick={() => !checked && save({ avatarFrame: frame })}
                className={cn(
                  'grid size-11 cursor-pointer place-items-center rounded-full border-2 transition-colors duration-100',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
                  checked ? 'border-foreground' : 'border-transparent hover:border-border-strong',
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'size-7 rounded-full',
                    frame
                      ? cn(FRAME_SWATCH[frame], 'ring-1 ring-border')
                      : 'border-2 border-dashed border-border-strong',
                  )}
                />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
