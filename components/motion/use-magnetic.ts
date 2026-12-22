'use client';

import { useEffect, useRef, useState, type Ref } from 'react';

/** How far the pull reaches past the element's edge, and the most it moves. */
const RANGE_PX = 48;
const MAX_SHIFT_PX = 3;

/**
 * A magnetic pull on desktop: as the cursor comes near, the element leans 2–3px towards it and
 * settles back when the cursor leaves. It uses the CSS `translate` property, so it never fights
 * a `transform` animation on the same element. Off on touch screens and with reduced motion.
 */
export function useMagnetic<T extends HTMLElement>(enabled = true): (node: T | null) => void {
  // In state, so the effect follows the element if it is swapped for another.
  const [element, setElement] = useState<T | null>(null);
  const frame = useRef(0);

  useEffect(() => {
    if (!enabled || !element) return;
    const fine = window.matchMedia('(pointer: fine)').matches;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || still) return;

    element.style.transition = [element.style.transition, 'translate 150ms ease-out']
      .filter(Boolean)
      .join(', ');
    let pointer = { x: 0, y: 0 };
    const apply = () => {
      frame.current = 0;
      const rect = element.getBoundingClientRect();
      const near =
        pointer.x > rect.left - RANGE_PX &&
        pointer.x < rect.right + RANGE_PX &&
        pointer.y > rect.top - RANGE_PX &&
        pointer.y < rect.bottom + RANGE_PX;
      if (!near || element.matches(':disabled')) {
        element.style.translate = '';
        return;
      }
      const pull = (offset: number, half: number) =>
        Math.max(-1, Math.min(1, offset / (half + RANGE_PX))) * MAX_SHIFT_PX;
      const x = pull(pointer.x - (rect.left + rect.width / 2), rect.width / 2);
      const y = pull(pointer.y - (rect.top + rect.height / 2), rect.height / 2);
      element.style.translate = `${x.toFixed(2)}px ${y.toFixed(2)}px`;
    };
    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      pointer = { x: event.clientX, y: event.clientY };
      frame.current ||= requestAnimationFrame(apply);
    };
    const onLeave = () => {
      element.style.translate = '';
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      cancelAnimationFrame(frame.current);
      frame.current = 0;
      element.style.translate = '';
    };
  }, [enabled, element]);

  return setElement;
}

/** One ref callback that fills several refs. */
export function mergeRefs<T>(...refs: (Ref<T> | undefined)[]): (value: T | null) => void {
  return (value) => {
    for (const ref of refs) {
      if (typeof ref === 'function') ref(value);
      else if (ref) (ref as { current: T | null }).current = value;
    }
  };
}
