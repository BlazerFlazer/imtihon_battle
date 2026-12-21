import { cn } from '@/lib/utils';

/** The torch's form by streak length: it grows new tongues at 7, 30 and 100 days. */
export function mashalStage(streak: number): 0 | 1 | 2 | 3 | 4 {
  if (streak <= 0) return 0;
  if (streak < 7) return 1;
  if (streak < 30) return 2;
  if (streak < 100) return 3;
  return 4;
}

const OUTER = {
  1: 'M24 16 L32 29 L29.5 40 H18.5 L16 29 Z',
  2: 'M24 6 L34 24 L31 40 H17 L14 24 Z',
  3: 'M24 2 L29.5 13 L35 9 L36 26 L31 40 H17 L12 26 L13 9 L18.5 13 Z',
  4: 'M24 2 L29.5 13 L35 9 L36 26 L31 40 H17 L12 26 L13 9 L18.5 13 Z',
} as const;
const INNER = 'M24 22 L28.5 31 L27 40 H21 L19.5 31 Z';

/**
 * "Mashʼal": the streak drawn as a torch in the site's lines (2px ink, lime flame, no emoji).
 * It sways gently while lit, burns dimmer on a day not yet practised (`dim`), and is an ember
 * with no flame at 0, which one answered question lights again. `flare` replays a short burst.
 */
export function Mashal({
  streak,
  dim = false,
  flare = 0,
  label,
  className,
}: {
  streak: number;
  dim?: boolean;
  /** Change the number to make the flame flare once (after an answer). */
  flare?: number;
  label: string;
  className?: string;
}) {
  const stage = mashalStage(streak);
  return (
    <svg
      viewBox="0 0 48 64"
      // Without a label it is decoration inside something that says the streak already.
      role={label ? 'img' : undefined}
      aria-label={label || undefined}
      aria-hidden={label ? undefined : true}
      className={cn('mashal shrink-0 overflow-visible text-foreground', className)}
      data-stage={stage}
      data-dim={dim || undefined}
    >
      {stage === 0 ? (
        // An ember: lit again by one answer.
        <rect x="21" y="35" width="6" height="5" className="fill-ink-soft" />
      ) : (
        <g key={flare} className={cn('mashal-flame', flare > 0 && 'mashal-flare')}>
          <path
            d={OUTER[stage]}
            className="fill-lime stroke-current"
            strokeWidth="2"
            strokeLinejoin="miter"
          />
          {stage >= 2 ? (
            <path d={INNER} className="fill-background stroke-current" strokeWidth="2" />
          ) : null}
        </g>
      )}
      {/* The handle. */}
      <path
        d="M13 40 H35 L30 62 H18 Z"
        className="fill-background stroke-current"
        strokeWidth="2"
      />
      {stage === 4 ? (
        // 100 days: a lime band round the handle.
        <path
          d="M14.8 47 H33.2 L32.3 51 H15.7 Z"
          className="fill-lime stroke-current"
          strokeWidth="2"
        />
      ) : null}
    </svg>
  );
}
