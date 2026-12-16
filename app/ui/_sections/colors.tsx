import { cn } from '@/lib/utils';
import { Section } from './section';

const swatches = [
  { name: 'Бумага', token: '--paper', hex: '#F6F1E7', className: 'bg-paper' },
  { name: 'Бумага 2', token: '--paper-2', hex: '#EFE7D8', className: 'bg-paper-2' },
  { name: 'Чернила', token: '--ink', hex: '#1C2340', className: 'bg-ink' },
  { name: 'Чернила мягкие', token: '--ink-soft', hex: '#5A6075', className: 'bg-ink-soft' },
  { name: 'Ручка', token: '--pen', hex: '#2747D6', className: 'bg-pen' },
  { name: 'Проверка', token: '--check', hex: '#E5484D', className: 'bg-check' },
  { name: 'Маркер', token: '--marker', hex: '#FFE45C', className: 'bg-marker' },
  { name: 'Верно', token: '--ok', hex: '#1E9E6A', className: 'bg-ok' },
] as const;

// Each texture has exactly one job; the caption says where it is allowed.
const textures = [
  { name: 'Бумага', where: 'фон всего сайта', className: 'texture-paper' },
  { name: 'Клетка', where: 'hero и математика', className: 'bg-grid bg-paper' },
  { name: 'Зерно', where: 'кнопки, штампы, акценты', className: 'bg-gradient-primary' },
  { name: 'Плёнка', where: 'hero и PRO', className: 'bg-gradient-pro' },
  { name: 'Тепловая карта', where: 'батлы', className: 'bg-thermal' },
  { name: 'Полутон', where: 'победа, пьедестал, значки', className: 'bg-paper text-primary-ink' },
  { name: 'Рифлёное стекло', where: 'карточка PRO', className: 'bg-gradient-pro' },
  { name: 'Изолинии', where: 'подвал', className: 'bg-contour bg-paper' },
] as const;

export function ColorsSection() {
  return (
    <Section
      id="colors"
      title="Цвета и текстуры"
      description="Бумага, чернила, синяя ручка, красная ручка проверяющего и жёлтый маркер. Для текста зелёного и красного есть тёмные *-ink оттенки (контраст AA). Тёмная тема — «ночной стол»."
    >
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {swatches.map((swatch) => (
          <div
            key={swatch.name}
            className="overflow-hidden rounded-card border border-border bg-card shadow-sm"
          >
            <div className={cn('h-16 border-b border-border', swatch.className)} />
            <div className="p-3">
              <p className="text-sm font-bold">{swatch.name}</p>
              <p className="text-xs text-muted-foreground">
                {swatch.token} · <span className="tabular-nums">{swatch.hex}</span>
              </p>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
        {textures.map((texture) => (
          <div
            key={texture.name}
            className="overflow-hidden rounded-card border border-border bg-card shadow-sm"
          >
            <div
              className={cn(
                'relative h-24 overflow-hidden border-b border-border',
                texture.className,
              )}
            >
              {texture.name === 'Полутон' ? (
                <span className="absolute inset-0 bg-halftone" />
              ) : null}
              {texture.name === 'Рифлёное стекло' ? (
                <span className="absolute inset-x-6 inset-y-4 rounded-card bg-fluted" />
              ) : null}
            </div>
            <div className="p-3">
              <p className="text-sm font-bold">{texture.name}</p>
              <p className="text-xs text-muted-foreground">{texture.where}</p>
            </div>
          </div>
        ))}
      </div>
    </Section>
  );
}
