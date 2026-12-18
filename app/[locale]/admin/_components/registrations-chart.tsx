'use client';

import { useTranslations } from 'next-intl';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export interface RegistrationRow {
  day: string;
  label: string;
  count: number;
}

function ChartTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: { payload: RegistrationRow }[];
}) {
  const row = payload?.[0]?.payload;
  const t = useTranslations('admin.home');
  if (!active || !row) return null;
  return (
    <div className="rounded-xs bg-foreground px-3 py-2 text-sm text-background">
      <p className="font-semibold">{row.day}</p>
      <p className="text-ink-soft">
        {t.rich('chartTip', {
          count: row.count,
          b: (chunks) => (
            <span className="font-semibold text-foreground tabular-nums">{chunks}</span>
          ),
        })}
      </p>
    </div>
  );
}

/** One series: new users per day for the last 30 days. */
export function RegistrationsChart({ rows }: { rows: RegistrationRow[] }) {
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={rows}
          margin={{ top: 8, right: 8, bottom: 0, left: -20 }}
          accessibilityLayer
        >
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={false}
            interval="preserveStartEnd"
            minTickGap={16}
            tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
          />
          <YAxis
            allowDecimals={false}
            tickLine={false}
            axisLine={false}
            tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
          />
          <Tooltip
            cursor={{ fill: 'var(--muted)', opacity: 0.6 }}
            content={<ChartTooltip />}
            isAnimationActive={false}
          />
          <Bar dataKey="count" fill="var(--chart-1)" radius={[4, 4, 0, 0]} maxBarSize={22} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
