import { Award, Flame, Medal, Star, Target, Trophy, Zap, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

// Lucide instead of the emoji stored with the badge: emoji render inconsistently across devices.
const icons: Record<string, { icon: LucideIcon; tone: string }> = {
  FIRST_TEST: { icon: Target, tone: 'from-sky-400 to-blue-600' },
  FIRST_WIN: { icon: Trophy, tone: 'from-amber-300 to-orange-500' },
  STREAK_7: { icon: Flame, tone: 'from-orange-400 to-rose-500' },
  STREAK_30: { icon: Zap, tone: 'from-fuchsia-400 to-violet-600' },
  CORRECT_100: { icon: Medal, tone: 'from-emerald-400 to-teal-600' },
  PERFECT_TEST: { icon: Star, tone: 'from-yellow-300 to-amber-500' },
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
  const { icon: Icon, tone } = icons[code] ?? { icon: Award, tone: 'from-primary to-primary-2' };
  return (
    <span
      aria-hidden="true"
      className={cn(
        'grid shrink-0 place-items-center rounded-full',
        sizes[size].box,
        owned
          ? cn('bg-linear-to-br text-white shadow-(--elev-sm) ring-4 ring-card', tone)
          : 'bg-muted text-muted-foreground',
        className,
      )}
    >
      <Icon className={sizes[size].icon} strokeWidth={2.25} />
    </span>
  );
}
