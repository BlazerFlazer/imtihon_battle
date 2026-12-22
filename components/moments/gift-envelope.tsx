'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { useLocale, useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';
import { toast } from '@/components/ui/toaster';
import { useApiFetch } from '@/lib/client/api-context';
import { burstFrom } from '@/lib/client/confetti';
import { useHaptics } from '@/lib/haptics/context';
import { duration, spring } from '@/lib/motion';
import { NEWCOMER_GIFT_PRO_DAYS, type Locale } from '@/lib/shared/constants';
import { formatDateTime } from '@/lib/shared/format';

/**
 * The newcomer gift after the first test: an envelope drawn in lines. A tap opens the flap and
 * the lime card slides out: three days of PRO, no payment, nothing renews.
 */
export default function GiftEnvelope({ onDone }: { onDone: (later: boolean) => void }) {
  const t = useTranslations('common.moments');
  const locale = useLocale();
  const api = useApiFetch();
  const router = useRouter();
  const haptics = useHaptics();
  const reduceMotion = useReducedMotion();
  const [state, setState] = useState<'closed' | 'opening' | 'open'>('closed');
  const [until, setUntil] = useState<string | null>(null);
  const card = useRef<HTMLDivElement>(null);
  const openButton = useRef<HTMLButtonElement>(null);
  const open = state === 'open';

  useEffect(() => {
    openButton.current?.focus({ preventScroll: true });
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onDone(!open);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onDone, open]);

  const claim = async () => {
    if (state !== 'closed') return;
    setState('opening');
    haptics.impact('medium');
    try {
      const { proUntil } = await api<{ proUntil: string }>('/api/me/gift', { method: 'POST' });
      setUntil(proUntil);
      setState('open');
      haptics.notify('success');
      window.setTimeout(() => void burstFrom(card.current, { big: true }), reduceMotion ? 0 : 380);
    } catch {
      toast.error(t('giftFailed'));
      setState('closed');
    }
  };

  const finish = () => {
    // PRO is on now: the page re-reads the user so unlocked parts open up.
    router.refresh();
    onDone(false);
  };

  return (
    <motion.div
      className="fixed inset-0 z-[80] grid place-items-center bg-[rgb(11_31_21/0.72)] p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: duration.base }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="gift-title"
        aria-describedby="gift-lead"
        className="dark flex w-full max-w-md flex-col items-center gap-6 rounded-card border-2 border-border-strong bg-forest px-6 pt-8 pb-6 text-center text-white"
      >
        <div>
          <h2 id="gift-title" className="title text-4xl">
            {t('giftTitle')}
          </h2>
          <p id="gift-lead" className="mt-1 text-white/80">
            {t('giftLead')}
          </p>
        </div>

        {/* The envelope: back, card, front pocket and the flap, in that order from the back. */}
        <button
          type="button"
          onClick={() => void claim()}
          disabled={state !== 'closed'}
          aria-label={t('giftOpen')}
          className="relative mt-28 h-40 w-64 cursor-pointer [perspective:700px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring focus-visible:outline-solid disabled:cursor-default"
        >
          <span className="absolute inset-0 rounded-sm border-2 border-lime bg-forest" />
          <motion.div
            ref={card}
            className="absolute inset-x-4 top-3 z-[1] flex h-36 flex-col justify-center rounded-sm bg-lime px-4 text-forest"
            initial={{ opacity: 0 }}
            animate={
              open
                ? reduceMotion
                  ? { opacity: 1 }
                  : { y: -104, opacity: 1 }
                : { y: 0, opacity: 0 }
            }
            transition={
              reduceMotion ? { duration: duration.base } : { ...spring.smooth, delay: 0.25 }
            }
          >
            <span className="title text-3xl leading-none">
              {t('giftCard', { days: NEWCOMER_GIFT_PRO_DAYS })}
            </span>
          </motion.div>
          <svg
            aria-hidden="true"
            viewBox="0 0 256 160"
            preserveAspectRatio="none"
            className="absolute inset-0 z-[2] size-full"
          >
            <path
              d="M1 52 L128 112 L255 52 L255 159 L1 159 Z"
              className="fill-forest stroke-lime"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path d="M1 159 L104 100 M255 159 L152 100" className="stroke-lime" strokeWidth="2" />
          </svg>
          <motion.svg
            aria-hidden="true"
            viewBox="0 0 256 96"
            preserveAspectRatio="none"
            className="absolute inset-x-0 top-0 h-24 w-full origin-top"
            style={{ zIndex: open ? 0 : 3 }}
            initial={false}
            animate={reduceMotion ? { opacity: open ? 0 : 1 } : { rotateX: open ? 180 : 0 }}
            transition={reduceMotion ? { duration: duration.base } : spring.smooth}
          >
            <path
              d="M1 1 L128 90 L255 1 Z"
              className="fill-forest stroke-lime"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </motion.svg>
        </button>

        <p className="min-h-12 text-sm text-white/80" aria-live="polite">
          {open && until
            ? t('giftUntil', { date: formatDateTime(until, locale as Locale) })
            : t('giftTap')}
        </p>

        {open ? (
          <Button size="lg" onClick={finish} className="w-full">
            {t('giftThanks')}
          </Button>
        ) : (
          <div className="flex w-full flex-col gap-2 sm:flex-row">
            <Button
              ref={openButton}
              size="lg"
              onClick={() => void claim()}
              loading={state === 'opening'}
              className="flex-1"
            >
              {t('giftOpen')}
            </Button>
            <Button size="lg" variant="ghost" onClick={() => onDone(true)} className="flex-1">
              {t('giftLater')}
            </Button>
          </div>
        )}
      </div>
    </motion.div>
  );
}
