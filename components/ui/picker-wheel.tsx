'use client';

import { useReducedMotion } from 'framer-motion';
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useHaptics } from '@/lib/haptics/context';
import { cn } from '@/lib/utils';

const ITEM = 40;
const VISIBLE = 5;
const PAD = ((VISIBLE - 1) / 2) * ITEM;

/**
 * An iOS-style drum: scroll, flick (native inertia and snapping) or drag it; every value that
 * passes the middle clicks (Telegram selection haptic). Values above and below turn away into
 * perspective and fade. The choice is committed when the drum comes to rest.
 * Keyboard: ↑ ↓, Page Up / Page Down (5 steps), Home, End.
 */
export function PickerWheel({
  values,
  value,
  onChange,
  label,
  format = String,
  className,
}: {
  values: readonly number[];
  value: number;
  onChange: (value: number) => void;
  /** Accessible name, e.g. "Savollar soni". */
  label: string;
  format?: (value: number) => string;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const haptics = useHaptics();
  const scroller = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLLIElement | null)[]>([]);
  const settle = useRef<number | undefined>(undefined);
  const indexOf = useCallback((target: number) => Math.max(0, values.indexOf(target)), [values]);
  const [active, setActive] = useState(() => indexOf(value));
  const activeRef = useRef(active);
  /** Where a key press sent the drum while it is still scrolling there. */
  const target = useRef<number | null>(null);

  /** Turns each item by its distance from the middle. */
  const paint = useCallback(() => {
    const node = scroller.current;
    if (!node) return;
    // Item i sits in the middle row when scrollTop is i × ITEM.
    const center = node.scrollTop;
    items.current.forEach((item, index) => {
      if (!item) return;
      const distance = (index * ITEM - center) / ITEM;
      const abs = Math.min(Math.abs(distance), 3);
      item.style.opacity = String(1 - abs * 0.28);
      item.style.transform = reduce
        ? ''
        : `perspective(320px) rotateX(${-distance * 22}deg) scale(${1 - abs * 0.06})`;
    });
  }, [reduce]);

  const scrollToIndex = useCallback(
    (index: number, smooth: boolean) => {
      scroller.current?.scrollTo({
        top: index * ITEM,
        behavior: smooth && !reduce ? 'smooth' : 'auto',
      });
    },
    [reduce],
  );

  // Follow the value from outside (and place the drum on mount).
  useEffect(() => {
    const index = indexOf(value);
    if (index !== activeRef.current || scroller.current?.scrollTop !== index * ITEM) {
      activeRef.current = index;
      setActive(index);
      scrollToIndex(index, false);
    }
    paint();
    // Only when the value itself changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const commit = useCallback(() => {
    target.current = null;
    const next = values[activeRef.current];
    if (next !== undefined && next !== value) onChange(next);
  }, [onChange, value, values]);

  const onScroll = () => {
    const node = scroller.current;
    if (!node) return;
    paint();
    const index = Math.min(values.length - 1, Math.max(0, Math.round(node.scrollTop / ITEM)));
    if (index !== activeRef.current) {
      activeRef.current = index;
      setActive(index);
      haptics.selection();
    }
    window.clearTimeout(settle.current);
    settle.current = window.setTimeout(commit, 140);
  };

  // Mouse drag on desktop (touch and wheels scroll natively).
  const drag = useRef<{ y: number; top: number } | null>(null);
  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== 'mouse' || !scroller.current) return;
    drag.current = { y: event.clientY, top: scroller.current.scrollTop };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.current || !scroller.current) return;
    scroller.current.scrollTop = drag.current.top - (event.clientY - drag.current.y);
  };
  const onPointerUp = (event: React.PointerEvent<HTMLDivElement>) => {
    const node = scroller.current;
    if (!drag.current || !node) return;
    const moved = Math.abs(event.clientY - drag.current.y);
    drag.current = null;
    if (moved < 4) {
      // A click, not a drag: the pointer capture keeps it from the row, so find the row here.
      const middle = node.getBoundingClientRect().top + PAD + ITEM / 2;
      const index = activeRef.current + Math.round((event.clientY - middle) / ITEM);
      scrollToIndex(Math.min(values.length - 1, Math.max(0, index)), true);
      return;
    }
    scrollToIndex(Math.round(node.scrollTop / ITEM), true);
  };

  const step = (by: number) => {
    const from = target.current ?? activeRef.current;
    const index = Math.min(values.length - 1, Math.max(0, from + by));
    target.current = index;
    scrollToIndex(index, true);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const moves: Record<string, number> = {
      ArrowUp: -1,
      ArrowDown: 1,
      PageUp: -5,
      PageDown: 5,
      Home: -values.length,
      End: values.length,
    };
    const by = moves[event.key];
    if (by === undefined) return;
    event.preventDefault();
    step(by);
  };

  useEffect(() => () => window.clearTimeout(settle.current), []);

  const current = values[active] ?? value;
  return (
    <div className={cn('relative w-28 select-none', className)} style={{ height: ITEM * VISIBLE }}>
      {/* The selection band: two rules across the middle row. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 border-y-2 border-border-strong"
        style={{ top: PAD, height: ITEM }}
      />
      <div
        ref={scroller}
        role="spinbutton"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={values[0]}
        aria-valuemax={values.at(-1)}
        aria-valuenow={current}
        aria-valuetext={format(current)}
        onScroll={onScroll}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className={cn(
          'scrollbar-none h-full snap-y snap-mandatory overflow-y-scroll overscroll-contain rounded-sm outline-none',
          'cursor-grab active:cursor-grabbing',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
        )}
        style={{
          paddingBlock: PAD,
          maskImage: 'linear-gradient(to bottom, transparent, black 30%, black 70%, transparent)',
        }}
      >
        <ul aria-hidden="true">
          {values.map((item, index) => (
            <li
              key={item}
              ref={(node) => {
                items.current[index] = node;
              }}
              onClick={() => scrollToIndex(index, true)}
              className={cn(
                'flex snap-center items-center justify-center data text-2xl will-change-transform',
                index === active ? 'font-bold text-foreground' : 'text-ink-soft',
              )}
              style={{ height: ITEM }}
            >
              {format(item)}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
