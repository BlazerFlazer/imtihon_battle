import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

/**
 * A placeholder drawn in pencil: soft graphite strokes on the paper that a highlight slowly
 * passes over while the real content is on its way.
 */
export function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'rounded-field bg-ink/8',
        'animate-shimmer bg-[linear-gradient(100deg,color-mix(in_oklab,var(--ink),transparent_93%)_0%,color-mix(in_oklab,var(--ink),transparent_93%)_40%,color-mix(in_oklab,var(--ink),transparent_97%)_50%,color-mix(in_oklab,var(--ink),transparent_93%)_60%,color-mix(in_oklab,var(--ink),transparent_93%)_100%)] bg-size-[250%_100%] motion-reduce:animate-none',
        className,
      )}
      {...props}
    />
  );
}
