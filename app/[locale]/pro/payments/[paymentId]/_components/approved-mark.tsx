'use client';

import { useEffect, useRef } from 'react';
import { Check } from '@/components/icons';
import { burstFrom } from '@/lib/client/confetti';
import { useHaptics } from '@/lib/haptics/context';

/**
 * "PRO is on": a green square with a tick, and the first time this payment is seen approved,
 * confetti bursts out of it.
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
    <span
      ref={ref}
      role="img"
      aria-label={label}
      className="grid size-12 animate-pop-in place-items-center rounded-xs bg-success text-success-foreground"
    >
      <Check className="size-7" />
    </span>
  );
}
