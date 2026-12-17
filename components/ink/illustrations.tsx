import { cn } from '@/lib/utils';

/*
 * Pen-and-paper drawings for the 404 and error pages. Plain inline SVG in the page's own
 * colours (paper, ink, red pen), so they cost no requests and follow the night theme.
 * Decorative: the heading next to each one carries the meaning.
 */
const line = 'fill-none stroke-current [stroke-linecap:round] [stroke-linejoin:round]';

/** An exam sheet running away on two little legs: "this page ran away from the exam". */
export function RunawaySheet({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 240 200" aria-hidden="true" className={cn('text-foreground', className)}>
      {/* Speed lines behind it. */}
      <g className={cn(line, 'text-ink-soft')} strokeWidth={2.4}>
        <path d="M14 72h34" />
        <path d="M6 96h44" />
        <path d="M20 120h28" />
      </g>
      {/* The sheet, tilted forward as it runs. */}
      <g transform="rotate(-8 130 90)">
        <path
          d="M74 22h96l14 14v116H74z"
          className="fill-paper stroke-current"
          strokeWidth={3}
          strokeLinejoin="round"
        />
        <path d="M170 22v14h14" className={line} strokeWidth={3} />
        {/* Red margin and ruled lines. */}
        <path d="M92 26v122" className={cn(line, 'text-check')} strokeWidth={2} />
        <g className={cn(line, 'text-ink-soft')} strokeWidth={1.6} opacity={0.6}>
          <path d="M100 58h70" />
          <path d="M100 74h70" />
          <path d="M100 90h56" />
          <path d="M100 106h66" />
          <path d="M100 122h48" />
        </g>
        {/* "404" written on it in pen. */}
        <text
          x="128"
          y="48"
          textAnchor="middle"
          className="fill-primary-ink font-hand"
          fontSize="24"
        >
          404
        </text>
        {/* A worried face. */}
        <circle cx="118" cy="132" r="2.6" className="fill-current" />
        <circle cx="140" cy="132" r="2.6" className="fill-current" />
        <path d="M120 142c5-3 13-3 18 0" className={line} strokeWidth={2.2} />
      </g>
      {/* Legs mid-stride, with shoes. */}
      <g className={line} strokeWidth={3.2}>
        <path d="M112 160l-14 20" />
        <path d="M98 180h-12" />
        <path d="M148 158l10 16 14-6" />
        <path d="M172 168l6 7" />
      </g>
      {/* Little dust puffs. */}
      <g className={cn(line, 'text-ink-soft')} strokeWidth={2}>
        <path d="M66 184c4-6 12-6 14 0" />
        <path d="M52 188c3-4 8-4 10 0" />
      </g>
    </svg>
  );
}

/** A sheet with an ink blot spilled across it: something broke. */
export function InkBlotSheet({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 220 190" aria-hidden="true" className={cn('text-foreground', className)}>
      <path
        d="M52 18h104l14 14v138H52z"
        className="fill-paper stroke-current"
        strokeWidth={3}
        strokeLinejoin="round"
        transform="rotate(4 110 95)"
      />
      <g transform="rotate(4 110 95)">
        <path d="M70 22v144" className={cn(line, 'text-check')} strokeWidth={2} />
        <g className={cn(line, 'text-ink-soft')} strokeWidth={1.6} opacity={0.6}>
          <path d="M80 50h76" />
          <path d="M80 66h60" />
          <path d="M80 82h70" />
          <path d="M80 146h52" />
        </g>
      </g>
      {/* The blot, with splashes and a drip running off the sheet. */}
      <g className="fill-primary-ink">
        <path d="M96 96c-14 2-20 16-12 26 5 6 2 14 10 16 9 2 12-6 20-4 10 3 20-2 20-12 0-7 8-10 6-18-3-10-16-9-22-14-8-6-14 4-22 6z" />
        <circle cx="146" cy="100" r="4.5" />
        <circle cx="80" cy="102" r="3.2" />
        <circle cx="140" cy="132" r="2.6" />
        <path d="M112 136c1 10 0 22 3 32 1 4 6 4 6 0 0-8-2-20-3-30z" />
      </g>
    </svg>
  );
}
