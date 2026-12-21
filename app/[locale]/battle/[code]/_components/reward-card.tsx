'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { useRef, useState } from 'react';
import { useApiFetch } from '@/lib/client/api-context';
import { burstFrom } from '@/lib/client/confetti';
import { useHaptics } from '@/lib/haptics/context';
import { duration, spring } from '@/lib/motion';
import type { MyBattleSummary } from '@/lib/shared/battle';
import { cn } from '@/lib/utils';

type Reward = MyBattleSummary['rewards'][number];

/**
 * The surprise after a battle (about one in four): a card lying face down that turns over on a
 * tap and shows the reward. Shown face down only the first time; afterwards it lies open.
 */
export function RewardCard({ reward }: { reward: Reward }) {
  const t = useTranslations('battle.results');
  const api = useApiFetch();
  const haptics = useHaptics();
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(reward.seen);
  const card = useRef<HTMLButtonElement>(null);

  const turn = () => {
    if (open) return;
    setOpen(true);
    haptics.notify('success');
    void burstFrom(card.current);
    api('/api/me/habits', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ rewardIds: [reward.id] }),
    }).catch(() => undefined);
  };

  const lucky = reward.kind === 'LUCKY_BADGE';
  const face = (
    <div className="flex h-full flex-col justify-between gap-3 p-5 text-forest">
      <p className="text-sm font-semibold">{t('rewardTitle')}</p>
      <p className="title text-4xl sm:text-5xl">
        {lucky ? t('rewardLucky') : t('rewardBonus', { xp: reward.xp })}
      </p>
      <p className="text-sm">{lucky ? t('rewardLuckyNote') : t('rewardBonusNote')}</p>
    </div>
  );

  return (
    <div className="[perspective:900px]">
      <motion.button
        ref={card}
        type="button"
        onClick={turn}
        disabled={open}
        aria-label={open ? undefined : `${t('rewardTitle')}. ${t('rewardTap')}`}
        aria-live="polite"
        className={cn(
          'relative block h-44 w-full rounded-sm text-left [transform-style:preserve-3d] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring focus-visible:outline-solid',
          !open && 'cursor-pointer',
        )}
        initial={false}
        animate={reduceMotion ? {} : { rotateY: open ? 180 : 0 }}
        transition={reduceMotion ? { duration: duration.base } : spring.smooth}
      >
        {/* Back of the card: the brand's lines and a lime square, nothing that gives it away. */}
        <span
          className={cn(
            'absolute inset-0 flex flex-col justify-between rounded-sm border-2 border-lime bg-forest p-5 text-white [backface-visibility:hidden]',
            reduceMotion && open && 'hidden',
          )}
        >
          <span className="text-sm font-semibold">{t('rewardTitle')}</span>
          <span aria-hidden="true" className="grid grid-cols-6 gap-1.5 self-start">
            {Array.from({ length: 12 }, (_, index) => (
              <span
                key={index}
                className={cn('size-3 rounded-[2px]', index === 7 ? 'bg-lime' : 'bg-white/20')}
              />
            ))}
          </span>
          <span className="title text-2xl">{t('rewardTap')}</span>
        </span>
        {/* Front: the reward on lime. */}
        <span
          className={cn(
            'absolute inset-0 rounded-sm border-2 border-forest bg-lime [backface-visibility:hidden]',
            reduceMotion ? (open ? 'block' : 'hidden') : '[transform:rotateY(180deg)]',
          )}
        >
          {face}
        </span>
      </motion.button>
    </div>
  );
}
