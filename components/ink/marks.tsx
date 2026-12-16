import { cn } from '@/lib/utils';

/*
 * Handwritten pen marks. Every stroke uses pathLength="1" so the shared `animate-draw`
 * keyframes (stroke-dashoffset 1 → 0) draw it in, whatever its real length.
 */
const stroke =
  'fill-none stroke-current [stroke-dasharray:1] [stroke-linecap:round] [stroke-linejoin:round]';

/** A loose loop drawn around a letter or number, overshooting where it closes. */
export function InkCircle({
  className,
  animate = true,
  stretch = false,
}: {
  className?: string;
  animate?: boolean;
  /** Stretch into an oval to fill a wide box (a score like 7/10); the line keeps its weight. */
  stretch?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 56 56"
      preserveAspectRatio={stretch ? 'none' : undefined}
      aria-hidden="true"
      className={cn('pointer-events-none', className)}
    >
      <path
        pathLength={1}
        d="M31 6C17 4 5 14 6 29s13 22 25 21 20-11 19-24S39 5 23 9c-4 1-7 3-9 6"
        vectorEffect={stretch ? 'non-scaling-stroke' : undefined}
        className={cn(stroke, stretch ? 'stroke-[3]' : 'stroke-[2.6]', animate && 'animate-draw')}
      />
    </svg>
  );
}

/** A quick tick, heavier at the end like a real pen. */
export function InkCheck({ className, animate = true }: { className?: string; animate?: boolean }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className={cn('pointer-events-none', className)}>
      <path
        pathLength={1}
        d="M7 25c4 2 8 6 11 12C24 24 32 13 43 6"
        className={cn(stroke, 'stroke-[4]', animate && 'animate-draw')}
      />
    </svg>
  );
}

/*
 * Strokes that stretch to any width are a mask over currentColor (an SVG scaled non-uniformly
 * would distort its dashes). They draw in left to right with `animate-wipe`.
 */
function StretchStroke({
  mask,
  className,
  animate,
}: {
  mask: string;
  className?: string;
  animate: boolean;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'pointer-events-none block bg-current [mask-size:100%_100%] [mask-repeat:no-repeat]',
        animate && 'animate-wipe',
        className,
      )}
      style={{ maskImage: `var(${mask})`, WebkitMaskImage: `var(${mask})` }}
    />
  );
}

/** A single strike through a line of text; stretches to the width of its box. */
export function InkStrike({
  className,
  animate = true,
}: {
  className?: string;
  animate?: boolean;
}) {
  return <StretchStroke mask="--hand-strike" className={className} animate={animate} />;
}

/** A hand-drawn arrow for margin notes; points right by default. */
export function InkArrow({ className, animate = true }: { className?: string; animate?: boolean }) {
  return (
    <svg viewBox="0 0 80 40" aria-hidden="true" className={cn('pointer-events-none', className)}>
      <path
        pathLength={1}
        d="M4 30C22 34 44 30 62 14"
        className={cn(stroke, 'stroke-[2.4]', animate && 'animate-draw')}
      />
      <path
        pathLength={1}
        d="M50 12l13 1-3 13"
        className={cn(stroke, 'stroke-[2.4]', animate && 'animate-draw [animation-delay:300ms]')}
      />
    </svg>
  );
}

/** An underline that wobbles slightly. */
export function InkUnderline({
  className,
  animate = true,
}: {
  className?: string;
  animate?: boolean;
}) {
  return <StretchStroke mask="--hand-underline" className={className} animate={animate} />;
}
