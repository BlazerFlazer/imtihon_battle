'use client';

import { motion, useAnimationControls, useReducedMotion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { Check, Snowflake } from '@/components/icons';
import { Mashal } from '@/components/mashal';
import { useHaptics } from '@/lib/haptics/context';
import type { WeekDay } from '@/lib/shared/habits';
import { cn } from '@/lib/utils';

const SEEN_KEY = 'ib-streak-seen';

const dayBox: Record<WeekDay['state'], string> = {
  done: 'border-2 border-border-strong bg-lime text-forest',
  frozen: 'border-2 border-dashed border-border-strong text-foreground',
  today: 'border-2 border-border-strong',
  missed: 'border border-border',
  future: 'border border-dashed border-border opacity-60',
};

/**
 * The streak: Mashʼal, the number of days and this week Monday to Sunday. When the streak has
 * grown since this browser last showed it, the number hops (with a little follow-through) and
 * the torch flares, once.
 */
export function StreakBoard({
  streak,
  longest,
  atRisk,
  freezeAvailable,
  week,
}: {
  streak: number;
  longest: number;
  atRisk: boolean;
  freezeAvailable: boolean;
  week: WeekDay[];
}) {
  const t = useTranslations('dashboard');
  const tc = useTranslations('common');
  const reduce = useReducedMotion();
  const haptics = useHaptics();
  const number = useAnimationControls();
  const [flare, setFlare] = useState(0);

  useEffect(() => {
    const seen = localStorage.getItem(SEEN_KEY);
    localStorage.setItem(SEEN_KEY, String(streak));
    // First visit on this browser: nothing to compare with, so no hop.
    if (seen === null || streak <= Number(seen)) return;
    const timer = window.setTimeout(() => {
      setFlare((value) => value + 1);
      haptics.impact('light');
      if (!reduce)
        void number.start({
          y: [0, -16, 3, 0],
          scale: [1, 1.14, 0.97, 1],
          transition: { duration: 0.6, times: [0, 0.35, 0.7, 1], ease: 'easeOut' },
        });
    }, 350);
    return () => window.clearTimeout(timer);
  }, [streak, reduce, number, haptics]);

  const note =
    streak === 0
      ? t('streakZero')
      : atRisk
        ? t('streakRisk')
        : t('longest', { days: tc('days', { count: longest }) });

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <p className="text-sm text-ink-soft">{t('streak')}</p>
      <div className="flex items-end gap-4">
        <Mashal
          streak={streak}
          dim={atRisk}
          flare={flare}
          label={streak > 0 ? t('mashal', { count: streak }) : t('mashalOut')}
          className="h-20 w-15"
        />
        <motion.span
          animate={number}
          className="inline-block data text-5xl leading-none font-semibold lg:text-6xl"
        >
          {streak}
        </motion.span>
        <span className="pb-1 text-sm font-semibold text-ink-soft">
          {tc('daysUnit', { count: streak })}
        </span>
      </div>
      <p className={cn('text-sm', atRisk ? 'font-semibold' : 'text-ink-soft')}>{note}</p>

      <div>
        <p className="sr-only">{t('week')}</p>
        <ol className="grid grid-cols-7 gap-1.5">
          {week.map((day, index) => (
            <li key={day.date} className="flex flex-col items-center gap-1">
              <span className="text-xs font-semibold text-ink-soft" aria-hidden="true">
                {t(`weekdays.d${index + 1}` as 'weekdays.d1')}
              </span>
              <span
                className={cn('grid size-8 place-items-center rounded-xs', dayBox[day.state])}
                title={t(`dayState.${day.state}`)}
              >
                {day.state === 'done' ? <Check className="size-4" /> : null}
                {day.state === 'frozen' ? <Snowflake className="size-4" /> : null}
                <span className="sr-only">
                  {t(`weekdays.d${index + 1}` as 'weekdays.d1')}: {t(`dayState.${day.state}`)}
                </span>
              </span>
            </li>
          ))}
        </ol>
        {streak > 0 ? (
          <p className="mt-3 text-xs text-ink-soft">
            {freezeAvailable ? t('freezeReady') : t('freezeUsed')}
          </p>
        ) : null}
      </div>
    </div>
  );
}
