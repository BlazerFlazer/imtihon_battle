'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import { Mashal } from '@/components/mashal';
import { useTitleName } from '@/components/title-text';
import { Button } from '@/components/ui/button';
import { useHaptics } from '@/lib/haptics/context';
import { duration } from '@/lib/motion';
import type { TitleView } from '@/lib/shared/titles';
import { DotDigits } from './dot-digits';
import { Stamp } from './stamp';

/**
 * 7, 30 or 100 days in a row: the whole screen. The number assembles itself on a scoreboard,
 * the Mashʼal flares into its new shape and the title is stamped underneath. Shown once.
 */
export default function MilestoneScreen({
  days,
  title,
  onDone,
}: {
  days: number;
  title: TitleView;
  onDone: () => void;
}) {
  const t = useTranslations('common.moments');
  const titleName = useTitleName();
  const haptics = useHaptics();
  const reduceMotion = useReducedMotion();
  const [flare, setFlare] = useState(0);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    haptics.notify('success');
    // The torch catches fire once the number has locked into place.
    const timer = window.setTimeout(() => setFlare(1), reduceMotion ? 0 : 900);
    button.current?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onDone();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
    };
  }, [haptics, onDone, reduceMotion]);

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      aria-labelledby="milestone-title"
      className="dark fixed inset-0 z-[80] flex flex-col items-center justify-center gap-8 overflow-y-auto bg-forest px-6 py-10 text-center text-white"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: duration.base }}
    >
      <div className="flex items-end gap-6">
        <DotDigits value={days} label={t('milestoneDays', { count: days })} />
        <Mashal streak={days} flare={flare} label="" className="h-24 w-16 sm:h-32 sm:w-20" />
      </div>
      <div className="flex flex-col items-center gap-3">
        <h2 id="milestone-title" className="title text-4xl text-balance sm:text-5xl">
          {t('milestoneDays', { count: days })}
        </h2>
        <p className="max-w-sm text-lg text-white/80">
          {days === 7 ? t('identity') : t('milestoneNote')}
        </p>
      </div>
      <Stamp
        label={t('newTitle')}
        name={titleName(title.code, title.subjectTitle)}
        delay={reduceMotion ? 0.2 : 1.3}
      />
      <Button ref={button} size="lg" onClick={onDone} className="min-w-48">
        {t('continue')}
      </Button>
    </motion.div>
  );
}
