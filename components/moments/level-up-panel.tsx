'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { AnimatedNumber } from '@/components/ui/animated-number';
import { playSound } from '@/lib/client/sound';
import { useHaptics } from '@/lib/haptics/context';
import { duration, ease } from '@/lib/motion';
import { levelProgress } from '@/lib/shared/progression';

const SHOWN_MS = 3_600;

/**
 * A new level: a panel drops in at the top. The XP bar runs to the end, pours over into an empty
 * bar that fills to where the player now is, the level number rolls over like an odometer and
 * "+1 level" lifts off. It leaves by itself; a tap closes it sooner.
 */
export default function LevelUpPanel({
  level,
  xp,
  onDone,
}: {
  level: number;
  xp: number;
  onDone: () => void;
}) {
  const t = useTranslations('common.moments');
  const haptics = useHaptics();
  const reduceMotion = useReducedMotion();
  const [shown, setShown] = useState(reduceMotion ? level : level - 1);
  const progress = levelProgress(xp);
  const percent = Math.round((progress.current / Math.max(1, progress.needed)) * 100);

  useEffect(() => {
    haptics.notify('success');
    playSound('levelUp');
    // The number rolls over when the old bar is full.
    const roll = window.setTimeout(() => setShown(level), reduceMotion ? 0 : 520);
    const leave = window.setTimeout(onDone, SHOWN_MS);
    return () => {
      window.clearTimeout(roll);
      window.clearTimeout(leave);
    };
  }, [haptics, level, onDone, reduceMotion]);

  return (
    <motion.div
      role="status"
      className="dark fixed inset-x-3 top-3 z-[90] mx-auto max-w-sm cursor-pointer rounded-card border-2 border-lime bg-forest p-4 text-white"
      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: duration.slow, ease: ease.out }}
      onClick={onDone}
    >
      <span className="sr-only">{t('levelReached', { level })}</span>
      <div className="flex items-end justify-between gap-4" aria-hidden="true">
        <div>
          <p className="text-sm text-white/70">{t('levelLabel')}</p>
          <p className="data text-[3rem] leading-none font-semibold text-lime">
            <AnimatedNumber value={shown} fromZero={false} />
          </p>
        </div>
        <motion.span
          className="title text-2xl text-lime"
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
          animate={reduceMotion ? { opacity: 1 } : { opacity: [0, 1, 1], y: [12, -4, -10] }}
          transition={{ duration: 0.9, delay: reduceMotion ? 0 : 0.5, ease: ease.out }}
        >
          {t('levelUp')}
        </motion.span>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-xs bg-white/15" aria-hidden="true">
        <motion.div
          className="h-full bg-lime"
          initial={{ width: reduceMotion ? `${percent}%` : '70%' }}
          animate={
            reduceMotion
              ? { width: `${percent}%` }
              : { width: ['70%', '100%', '100%', '0%', `${percent}%`] }
          }
          transition={
            reduceMotion
              ? { duration: 0 }
              : { duration: 1.3, times: [0, 0.32, 0.4, 0.41, 1], ease: 'easeOut' }
          }
        />
      </div>
      <p className="mt-2 text-sm text-white/70" aria-hidden="true">
        {t('levelLeft', { xp: progress.needed - progress.current })}
      </p>
    </motion.div>
  );
}
