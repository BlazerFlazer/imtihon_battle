import { Section } from './section';

const scale = [
  { size: 48, className: 'text-3xl font-extrabold', sample: 'Imtihonga tayyormisan?' },
  { size: 32, className: 'text-2xl font-extrabold', sample: 'Kvadrat tenglamalar' },
  { size: 24, className: 'text-xl font-bold', sample: 'Bugungi natijang: 8 / 10' },
  { size: 20, className: 'text-lg font-bold', sample: 'Oʻzbek tili va adabiyoti' },
  {
    size: 16,
    className: 'text-base',
    sample: 'Toʻgʻri javob: gʻisht, oʻquvchi, Oʻzbekiston. Ещё и кириллица.',
  },
  {
    size: 14,
    className: 'text-sm text-muted-foreground',
    sample: 'Bugun 15 tadan 7 ta savol qoldi',
  },
  {
    size: 12,
    className: 'text-xs text-muted-foreground',
    sample: 'Yangilanish 00:00 da (Toshkent vaqti)',
  },
] as const;

export function TypographySection() {
  return (
    <Section
      id="type"
      title="Типографика"
      description="Inter: латиница с oʻ / gʻ (U+02BB) и кириллица. Шкала 12 / 14 / 16 / 20 / 24 / 32 / 48 — других размеров в теме нет."
    >
      <div className="divide-y divide-border overflow-hidden rounded-card border border-border bg-card">
        {scale.map((row) => (
          <div key={row.size} className="flex items-baseline gap-6 px-6 py-4">
            <span className="w-8 shrink-0 text-xs font-semibold text-muted-foreground tabular-nums">
              {row.size}
            </span>
            <p className={`${row.className} min-w-0 text-pretty [overflow-wrap:anywhere]`}>
              {row.sample}
            </p>
          </div>
        ))}
      </div>
    </Section>
  );
}
