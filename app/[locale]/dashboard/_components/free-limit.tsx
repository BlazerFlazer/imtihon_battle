'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

const KEY = 'ib-free-left';

/**
 * Today's free questions as 15 segments. Lit ones are still free. Those spent since this browser
 * last showed the strip go out one by one, left of the end first.
 */
export function FreeLimit({
  remaining,
  limit,
  today,
}: {
  remaining: number;
  limit: number;
  today: string;
}) {
  const t = useTranslations('dashboard');
  // What to show lit before the fade: the last seen count today, if it was higher.
  const [lit, setLit] = useState(remaining);
  // Where the fade starts from: segments between `remaining` and this go out right to left.
  const [from, setFrom] = useState(remaining);

  useEffect(() => {
    const [day, seen] = (sessionStorage.getItem(KEY) ?? '').split(':');
    sessionStorage.setItem(KEY, `${today}:${remaining}`);
    const previous = day === today ? Number(seen) : Number.NaN;
    if (!(previous > remaining)) {
      setLit(remaining);
      return;
    }
    setLit(previous);
    setFrom(previous);
    // Next frame: drop to the real count, and the CSS transition walks the segments out.
    const frame = requestAnimationFrame(() => requestAnimationFrame(() => setLit(remaining)));
    return () => cancelAnimationFrame(frame);
  }, [remaining, today]);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-baseline justify-between gap-4">
        <p className="text-sm text-ink-soft">{t('freeTitle')}</p>
        <p className={cn('text-sm', remaining === 0 ? 'text-ink-soft' : 'font-semibold')}>
          {remaining > 0 ? t('freeLeftCount', { count: remaining }) : null}
        </p>
      </div>
      <div
        role="meter"
        aria-label={t('freeLeft')}
        aria-valuemin={0}
        aria-valuemax={limit}
        aria-valuenow={remaining}
        className="flex gap-1"
      >
        {Array.from({ length: limit }, (_, index) => {
          const on = index < lit;
          // Spent segments go out from the right end of the old run, 70 ms apart.
          const order = index < from ? from - 1 - index : 0;
          return (
            <span
              key={index}
              aria-hidden="true"
              className={cn(
                'h-4 flex-1 rounded-[2px] border transition-[background-color,border-color] duration-300 ease-out motion-reduce:duration-0',
                on ? 'border-border-strong bg-lime' : 'border-border bg-transparent',
              )}
              style={{ transitionDelay: on ? '0ms' : `${order * 70}ms` }}
            />
          );
        })}
      </div>
      {remaining === 0 ? <p className="text-sm text-ink-soft">{t('freeEmpty')}</p> : null}
    </div>
  );
}
