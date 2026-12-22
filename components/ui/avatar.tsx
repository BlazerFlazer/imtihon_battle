'use client';

import { Avatar as AvatarPrimitive } from 'radix-ui';
import type { AvatarFrame } from '@/lib/shared/constants';
import { cn } from '@/lib/utils';

/** The frame colour a player picked in the profile; it replaces the PRO ring. */
const frameClasses: Record<AvatarFrame, string> = {
  forest: 'bg-forest p-[2px] dark:bg-white',
  lime: 'bg-lime p-[2px]',
  fuchsia: 'bg-fuchsia p-[2px]',
  ink: 'bg-ink p-[2px] dark:bg-white',
};

const sizeClasses = {
  sm: 'size-8 text-xs',
  md: 'size-11 text-sm',
  lg: 'size-16 text-lg',
  xl: 'size-24 text-xl',
} as const;

interface AvatarProps {
  name: string;
  src?: string | null;
  size?: keyof typeof sizeClasses;
  /** A lime ring for PRO members. */
  pro?: boolean;
  frame?: AvatarFrame | null;
  className?: string;
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = parts.slice(0, 2).map((part) => part[0]?.toUpperCase() ?? '');
  return letters.join('') || '?';
}

// Stable, pleasant fallback colours derived from the name.
const fallbackTones = [
  'bg-primary-soft text-primary-ink',
  'bg-success-soft text-success-ink',
  'bg-warning-soft text-warning-ink',
  'bg-error-soft text-error-ink',
] as const;

function toneFor(name: string): string {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return fallbackTones[hash % fallbackTones.length] ?? fallbackTones[0];
}

export function Avatar({ name, src, size = 'md', pro = false, frame, className }: AvatarProps) {
  return (
    <AvatarPrimitive.Root
      className={cn(
        'relative inline-flex shrink-0 overflow-hidden rounded-full select-none',
        frame ? frameClasses[frame] : pro && 'bg-primary p-[2px]',
        sizeClasses[size],
        className,
      )}
    >
      <span className="relative flex size-full overflow-hidden rounded-full bg-card">
        {src ? (
          <AvatarPrimitive.Image src={src} alt={name} className="size-full object-cover" />
        ) : null}
        <AvatarPrimitive.Fallback
          delayMs={src ? 400 : 0}
          className={cn('grid size-full place-items-center font-bold', toneFor(name))}
          aria-label={name}
        >
          {initials(name)}
        </AvatarPrimitive.Fallback>
      </span>
    </AvatarPrimitive.Root>
  );
}
