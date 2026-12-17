'use client';

import { useTranslations } from 'next-intl';
import { Bar, BarChart, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

export interface SubjectAccuracyRow {
  name: string;
  percent: number;
  correct: number;
  total: number;
}

function ChartTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: { payload: SubjectAccuracyRow }[];
}) {
  const t = useTranslations('profile.chart');
  const row = payload?.[0]?.payload;
  if (!active || !row) return null;
  return (
    <div className="rounded-field border border-border bg-card px-3 py-2 text-sm shadow-(--elev-md)">
      <p className="font-bold">{row.name}</p>
      <p className="text-muted-foreground">
        <span className="font-bold text-foreground tabular-nums">{row.percent}%</span> ·{' '}
        {t('correctOf', { correct: row.correct, total: row.total })}
      </p>
    </div>
  );
}

/** One series (accuracy per subject), so no legend: names sit on the axis, values at bar ends. */
export function SubjectAccuracyChart({ rows }: { rows: SubjectAccuracyRow[] }) {
  const t = useTranslations('profile.chart');
  return (
    <figure>
      <div className="h-(--chart-h)" style={{ '--chart-h': `${rows.length * 52 + 8}px` } as never}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={rows}
            layout="vertical"
            margin={{ top: 4, right: 48, bottom: 4, left: 0 }}
            barCategoryGap={14}
            accessibilityLayer
          >
            <XAxis type="number" domain={[0, 100]} hide />
            <YAxis
              type="category"
              dataKey="name"
              width={104}
              tickLine={false}
              axisLine={false}
              tick={{ fill: 'var(--muted-foreground)', fontSize: 14, fontWeight: 600 }}
            />
            <Tooltip
              cursor={{ fill: 'var(--muted)', opacity: 0.6 }}
              content={<ChartTooltip />}
              isAnimationActive={false}
            />
            <Bar
              dataKey="percent"
              fill="var(--chart-1)"
              radius={[0, 4, 4, 0]}
              background={{ fill: 'var(--muted)', radius: 4 }}
            >
              <LabelList
                dataKey="percent"
                position="right"
                formatter={(value: unknown) => `${String(value)}%`}
                style={{ fill: 'var(--foreground)', fontSize: 14, fontWeight: 700 }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <table className="sr-only">
        <caption>{t('caption')}</caption>
        <thead>
          <tr>
            <th scope="col">{t('subject')}</th>
            <th scope="col">{t('accuracy')}</th>
            <th scope="col">{t('correct')}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name}>
              <th scope="row">{row.name}</th>
              <td>{row.percent}%</td>
              <td>
                {row.correct} / {row.total}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}
