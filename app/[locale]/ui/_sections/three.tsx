import { Scene3D } from '@/components/three/scene-3d';
import { Section } from './section';

export function ThreeSection() {
  return (
    <Section
      id="three"
      title="3D"
      description="Кубик для главной и кристалл для PRO. Сначала показывается статичный WebP-рендер того же кадра, WebGL грузится, только когда сцена рядом с экраном, и останавливается вне экрана. В Mini App, при «уменьшить движение» и на слабых устройствах остаётся картинка. Нажмите на грань кубика."
    >
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="overflow-hidden rounded-card border border-border bg-paper bg-grid shadow-md">
          <Scene3D kind="cube" />
        </div>
        <div className="relative overflow-hidden rounded-card border-2 border-edge bg-gradient-pro shadow-(--elev-sticker)">
          <Scene3D kind="crystal" className="mx-auto max-w-sm" />
          {/* Fluted glass over the lower half, as on the PRO card. */}
          <div className="absolute inset-x-0 bottom-0 h-1/2 border-t-2 border-edge bg-fluted" />
        </div>
      </div>
    </Section>
  );
}
