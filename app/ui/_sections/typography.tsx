import { InkArrow } from '@/components/ink/marks';
import { Section } from './section';

const scale = [
  { size: 48, className: 'font-display text-3xl', sample: 'Imtihonga tayyormisan?' },
  { size: 32, className: 'font-display text-2xl', sample: 'Kvadrat tenglamalar' },
  { size: 24, className: 'font-display text-xl', sample: 'Bugungi natijang: 8 / 10' },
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
      description="Unbounded — заголовки, Manrope — текст и интерфейс, Caveat — редкие пометки на полях. Все три с oʻ / gʻ (U+02BB) и кириллицей. Числа — tabular-nums."
    >
      <div className="divide-y divide-border overflow-hidden rounded-card border border-border bg-card shadow-md">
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
        <div className="flex flex-wrap items-center gap-x-8 gap-y-4 px-6 py-6">
          <p className="font-display text-2xl">
            Imtihonga <span className="mark-marker">tayyor</span>misan?
          </p>
          <div className="flex items-end gap-1 text-primary-ink">
            <InkArrow className="h-8 w-16 -scale-x-100" />
            <span className="font-hand text-2xl leading-none">
              bu yerdan boshla — oʻzing koʻrasan!
            </span>
          </div>
        </div>
      </div>
    </Section>
  );
}
