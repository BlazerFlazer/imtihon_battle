'use client';

import { Button } from '@/components/ui/button';

/** The demo's card: a sticker on the thermal background. */
export const DEMO_CARD_CLASS =
  'rounded-card border-2 border-edge bg-card p-5 text-card-foreground shadow-(--elev-sticker) sm:p-6';

/** The demo before it starts. Kept apart from the game so it renders without the animation code. */
export function DemoIntro({ onStart }: { onStart: () => void }) {
  return (
    <div className="flex flex-col items-center gap-5 py-10 text-center">
      <p className="max-w-sm text-lg font-bold text-balance">
        Bitta savol, 15 soniya va uchta raqib. Tez va toʻgʻri javob koʻproq ball beradi.
      </p>
      <Button size="lg" onClick={onStart}>
        Sinab koʻrish
      </Button>
    </div>
  );
}
