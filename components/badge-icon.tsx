import type { ComponentType } from 'react';
import {
  Clover,
  Fire,
  Lightning,
  Medal,
  SealCheck,
  Star,
  Target,
  Trophy,
  type IconProps,
} from '@/components/icons';
import { cn } from '@/lib/utils';

// Icons instead of the emoji stored with the badge: emoji render differently on every device.
const icons: Record<string, ComponentType<IconProps>> = {
  FIRST_TEST: Target,
  FIRST_WIN: Trophy,
  STREAK_7: Fire,
  STREAK_30: Lightning,
  CORRECT_100: Medal,
  PERFECT_TEST: Star,
  LUCKY: Clover,
  YUZLIK: SealCheck,
};

const sizes = {
  md: { box: 'size-14', icon: 'size-7' },
  lg: { box: 'size-24', icon: 'size-12' },
} as const;

/** An earned badge is a lime square with an ink edge; one still to earn is a dashed outline. */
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
  const Icon = icons[code] ?? Medal;
  return (
    <span
      aria-hidden="true"
      className={cn(
        'grid shrink-0 place-items-center rounded-sm border-2',
        sizes[size].box,
        owned
          ? 'border-forest bg-lime text-forest'
          : 'border-dashed border-border-strong/40 text-ink-soft',
        className,
      )}
    >
      <Icon className={sizes[size].icon} />
    </span>
  );
}
