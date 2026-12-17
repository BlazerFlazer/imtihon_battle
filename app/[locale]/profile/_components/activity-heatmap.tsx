'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { activityLevel } from '@/lib/shared/activity';
import { useLocale, useTranslations } from 'next-intl';
import { formatDay, shortMonth } from '@/lib/shared/format';
import type { ActivityDay } from '@/lib/shared/profile';
import { cn } from '@/lib/utils';

const levelClass = [
  'bg-(--heat-0)',
  'bg-(--heat-1)',
  'bg-(--heat-2)',
  'bg-(--heat-3)',
  'bg-(--heat-4)',
] as const;

/** GitHub-style grid: one column per week (Monday on top), one hue light → dark. */
export function ActivityHeatmap({ days, todayKey }: { days: ActivityDay[]; todayKey: string }) {
  const scroller = useRef<HTMLDivElement>(null);
  const t = useTranslations('profile.heatmap');
  const locale = useLocale();
  const weekdayLabels = t('weekdays').split(',');
  const [hovered, setHovered] = useState<{ day: ActivityDay; x: number; y: number } | null>(null);
  const max = useMemo(() => Math.max(0, ...days.map((day) => day.count)), [days]);
  const weeks = useMemo(() => {
    const result: ActivityDay[][] = [];
    for (let index = 0; index < days.length; index += 7) result.push(days.slice(index, index + 7));
    return result;
  }, [days]);
  // A label marks the first week of each month; the partial month at the left edge is skipped
  // when the next label would follow too closely to fit.
  const monthLabels = useMemo(() => {
    const labels: (string | null)[] = weeks.map((week, index) => {
      const month = Number(week[0]?.date.slice(5, 7) ?? 0);
      const previous = Number(weeks[index - 1]?.[0]?.date.slice(5, 7) ?? -1);
      return month !== previous ? shortMonth(month, locale) : null;
    });
    const next = labels.findIndex((label, index) => index > 0 && label !== null);
    if (next !== -1 && next < 3) labels[0] = null;
    return labels;
  }, [weeks, locale]);
  const activeDays = days.filter((day) => day.count > 0).length;
  const total = days.reduce((sum, day) => sum + day.count, 0);

  // On narrow screens show the most recent weeks first.
  useEffect(() => {
    const node = scroller.current;
    if (node) node.scrollLeft = node.scrollWidth;
  }, []);

  function show(day: ActivityDay, target: HTMLElement) {
    const box = target.getBoundingClientRect();
    const host = scroller.current?.parentElement?.getBoundingClientRect();
    if (!host) return;
    setHovered({ day, x: box.left - host.left + box.width / 2, y: box.top - host.top });
  }

  return (
    <figure className="relative">
      <div ref={scroller} className="scrollbar-none overflow-x-auto pb-1">
        <div className="inline-flex flex-col gap-1.5" aria-hidden="true">
          <div className="flex gap-[3px] pl-7 text-xs font-semibold text-ink-soft">
            {weeks.map((week, index) => (
              <span key={week[0]?.date ?? index} className="w-3 overflow-visible whitespace-nowrap">
                {monthLabels[index] ?? ''}
              </span>
            ))}
          </div>
          <div className="flex gap-[3px]">
            <div className="mr-1 flex w-6 flex-col gap-[3px] text-[11px] leading-3 font-semibold text-ink-soft">
              {weekdayLabels.map((label, index) => (
                <span key={index} className="h-3">
                  {label}
                </span>
              ))}
            </div>
            {weeks.map((week) => (
              <div key={week[0]?.date} className="flex flex-col gap-[3px]">
                {week.map((day) => {
                  const future = day.date > todayKey;
                  return future ? (
                    <span key={day.date} className="size-3" aria-hidden="true" />
                  ) : (
                    <span
                      key={day.date}
                      onMouseEnter={(event) => show(day, event.currentTarget)}
                      onMouseLeave={() => setHovered(null)}
                      className={cn(
                        'size-3 rounded-[3px] outline-offset-1 hover:outline-2 hover:outline-foreground/40 hover:outline-solid',
                        levelClass[activityLevel(day.count, max)],
                      )}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </div>

      {hovered ? (
        <div
          role="tooltip"
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-field border border-border bg-card px-2.5 py-1.5 text-xs whitespace-nowrap shadow-(--elev-md)"
          style={{ left: hovered.x, top: hovered.y - 6 }}
        >
          <span className="font-bold tabular-nums">
            {t('answers', { count: hovered.day.count })}
          </span>
          <span className="text-ink-soft">
            {' '}
            · {formatDay(`${hovered.day.date}T12:00:00+05:00`, locale)}
          </span>
        </div>
      ) : null}

      <figcaption className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm text-ink-soft">
        <span>
          {t.rich('summary', {
            days: activeDays,
            total,
            b: (chunks) => <span className="font-bold text-foreground">{chunks}</span>,
          })}
        </span>
        <span className="flex items-center gap-1.5 text-xs" aria-hidden="true">
          {t('less')}
          {levelClass.map((className) => (
            <span key={className} className={cn('size-3 rounded-[3px]', className)} />
          ))}
          {t('more')}
        </span>
      </figcaption>
    </figure>
  );
}
