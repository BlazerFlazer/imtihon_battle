import { cn } from '@/lib/utils';

/**
 * The "›" after "See all" / "Continue": on hover (or keyboard focus) of its link a tail is drawn
 * into it, turning it into "→", and it nudges right. Pure CSS (`.more-arrow` in globals.css).
 */
export function MoreArrow({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn('more-arrow inline-block size-[1em] shrink-0', className)}
    >
      <path className="more-arrow-tail" d="M2.5 8h10" pathLength={1} />
      <path d="M8.5 3.5 13 8l-4.5 4.5" />
    </svg>
  );
}
