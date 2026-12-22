'use client';

import { useEffect, useState } from 'react';
import { DotDigits } from '@/components/moments/dot-digits';
import { AnimatedNumber } from '@/components/ui/animated-number';
import { cn } from '@/lib/utils';

/** ↑ ↑ ↓ ↓ ← → ← → B A */
const KONAMI = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a',
];
const RETRO_MS = 10_000;

/**
 * The landing page's four counts from the database. The Konami code turns it into a stadium
 * board for ten seconds: every number is built from small lit squares.
 */
export function Scoreboard({
  items,
  retroLabel,
  className,
}: {
  items: { key: string; label: string; value: number }[];
  retroLabel: string;
  className?: string;
}) {
  const [retro, setRetro] = useState(false);

  useEffect(() => {
    let step = 0;
    const onKey = (event: KeyboardEvent) => {
      const target = event.target;
      if (
        target instanceof Element &&
        target.closest('input, textarea, select, [contenteditable="true"]')
      )
        return;
      const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
      step = key === KONAMI[step] ? step + 1 : key === KONAMI[0] ? 1 : 0;
      if (step === KONAMI.length) {
        step = 0;
        setRetro(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!retro) return;
    const back = window.setTimeout(() => setRetro(false), RETRO_MS);
    return () => window.clearTimeout(back);
  }, [retro]);

  return (
    <>
      <dl className={className}>
        {items.map((item, index) => (
          <div
            key={item.key}
            className={cn(
              'flex flex-col-reverse justify-end gap-2 py-8',
              index > 0 && 'md:border-l md:border-border md:pl-6',
              index % 2 === 1 && 'border-l border-border pl-4 sm:pl-6',
              index > 1 && 'border-t border-border md:border-t-0',
            )}
          >
            <dt className="text-sm text-ink-soft">{item.label}</dt>
            <dd className="relative data text-2xl leading-none font-semibold sm:text-3xl lg:text-4xl">
              {/* The number keeps its place while the board shows, so nothing below moves. */}
              <span className={retro ? 'invisible' : undefined}>
                <AnimatedNumber value={item.value} />
              </span>
              {retro ? (
                <span className="absolute bottom-0 left-0">
                  <DotDigits
                    value={item.value}
                    label={String(item.value)}
                    dot="clamp(0.12rem, 0.45vw, 0.34rem)"
                  />
                </span>
              ) : null}
            </dd>
          </div>
        ))}
      </dl>
      <p className="sr-only" aria-live="polite">
        {retro ? retroLabel : ''}
      </p>
    </>
  );
}
