import { Award, Flame, Medal, Star, Target, Trophy, Zap, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

// Lucide instead of the emoji stored with the badge: emoji render inconsistently across devices.
// Each badge is a round rubber stamp: ink ring, a halftone wash in the stamp colour, the icon.
const icons: Record<string, { icon: LucideIcon; tone: string }> = {
  FIRST_TEST: { icon: Target, tone: 'text-primary-ink bg-primary-soft' },
  FIRST_WIN: { icon: Trophy, tone: 'text-ink bg-marker' },
  STREAK_7: { icon: Flame, tone: 'text-error-ink bg-error-soft' },
  STREAK_30: { icon: Zap, tone: 'text-ink bg-iridescent' },
  CORRECT_100: { icon: Medal, tone: 'text-success-ink bg-success-soft' },
  PERFECT_TEST: { icon: Star, tone: 'text-warning-ink bg-warning-soft' },
};

const sizes = {
  md: { box: 'size-14', icon: 'size-7' },
  lg: { box: 'size-24', icon: 'size-12' },
} as const;

export function BadgeIcon({
  code,
  owned = true,
  size = 'md',
  className,
}: {
  code: string;
  owned?: boolean;
  size?: keyof typeof sizes;
  className?: string;
}) {
  const { icon: Icon, tone } = icons[code] ?? {
    icon: Award,
    tone: 'text-primary-ink bg-primary-soft',
  };
  return (
    <span
      aria-hidden="true"
      className={cn(
        'relative isolate grid shrink-0 place-items-center overflow-hidden rounded-full',
        sizes[size].box,
        owned
          ? cn('border-2 border-edge shadow-(--elev-sticker)', tone)
          : 'border-2 border-dashed border-ink/35 bg-transparent text-ink-soft',
        className,
      )}
    >
      {owned ? (
        <>
          <span className="absolute inset-0 -z-10 bg-halftone opacity-25" />
          {/* Inner ring, like the rim of a rubber stamp. */}
          <span className="absolute inset-1 rounded-full border border-current opacity-40" />
        </>
      ) : null}
      <Icon className={sizes[size].icon} strokeWidth={2} />
    </span>
  );
}
