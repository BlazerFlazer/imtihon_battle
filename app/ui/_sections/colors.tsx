import { Section } from './section';

const swatches = [
  { name: 'Primary', token: '--primary', hex: '#6D5EF5', className: 'bg-gradient-primary' },
  { name: 'Success', token: '--success', hex: '#16C784', className: 'bg-success' },
  { name: 'Error', token: '--error', hex: '#FF5A5F', className: 'bg-error' },
  { name: 'Warning', token: '--warning', hex: '#FFB020', className: 'bg-warning' },
  {
    name: 'PRO',
    token: '--pro-from → --pro-to',
    hex: '#F7B733 → #FC4A1A',
    className: 'bg-gradient-pro',
  },
] as const;

const surfaces = [
  { name: 'Background', token: '--background', className: 'bg-background' },
  { name: 'Card', token: '--card', className: 'bg-card' },
  { name: 'Muted', token: '--muted', className: 'bg-muted' },
  { name: 'Primary soft', token: '--primary-soft', className: 'bg-primary-soft' },
] as const;

export function ColorsSection() {
  return (
    <Section
      id="colors"
      title="Цвета"
      description="Все цвета — CSS-переменные в app/globals.css, у каждой есть пара для тёмной темы."
    >
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {swatches.map((swatch) => (
          <div
            key={swatch.name}
            className="overflow-hidden rounded-card border border-border bg-card"
          >
            <div className={`h-20 ${swatch.className}`} />
            <div className="p-4">
              <p className="text-sm font-bold">{swatch.name}</p>
              <p className="text-xs text-muted-foreground">{swatch.hex}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {surfaces.map((surface) => (
          <div
            key={surface.name}
            className={`flex h-24 flex-col justify-end rounded-card border border-border p-4 ${surface.className}`}
          >
            <p className="text-sm font-bold">{surface.name}</p>
            <p className="text-xs text-muted-foreground">{surface.token}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}
