'use client';

import { useEffect, useRef } from 'react';
import { CheckDraw } from '@/components/motion/check-draw';
import { burstFrom } from '@/lib/client/confetti';
import { useHaptics } from '@/lib/haptics/context';

/**
 * "PRO is on": the tick lands out of a blur and draws itself, and the first time this payment is
 * seen approved, confetti bursts out of it. Later visits only draw the tick.
 */
export function ApprovedMark({ paymentId, label }: { paymentId: string; label: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const haptics = useHaptics();
  useEffect(() => {
    const key = `ib:celebrated:${paymentId}`;
    try {
      if (localStorage.getItem(key)) return;
      localStorage.setItem(key, '1');
    } catch {
      // Private mode: celebrate anyway.
    }
    haptics.notify('success');
    const timer = setTimeout(() => void burstFrom(ref.current, { big: true }), 450);
    return () => clearTimeout(timer);
  }, [paymentId, haptics]);
  return (
    <span ref={ref} className="inline-block text-success-ink">
      <CheckDraw size="lg" className="size-16" label={label} />
    </span>
  );
}
