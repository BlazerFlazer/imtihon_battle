import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

/**
 * Loading pages in the shape of what is coming: a title, then rows (catalog, rankings, admin
 * tables) or a profile block. Flat bars on rules, no boxes.
 */
export function PageSkeleton({
  variant,
  className,
}: {
  variant: 'cards' | 'list' | 'profile';
  className?: string;
}) {
  return (
    <div className={cn('flex flex-col gap-8', className)} role="status" aria-busy="true">
      <Skeleton className="h-10 w-2/3 max-w-sm" />
      {variant === 'profile' ? (
        <div className="grid grid-cols-2 border-y-2 border-border-strong sm:grid-cols-4">
          {Array.from({ length: 4 }, (_, index) => (
            <div
              key={index}
              className="flex flex-col gap-2 border-l border-border p-4 first:border-l-0"
            >
              <Skeleton className="h-3 w-1/2" />
              <Skeleton className="h-8 w-2/3" />
            </div>
          ))}
        </div>
      ) : null}
      <div className="flex flex-col border-t-2 border-border-strong">
        {Array.from({ length: variant === 'list' ? 8 : 6 }, (_, index) => (
          <div key={index} className="flex items-center gap-4 border-b border-border py-4">
            <Skeleton className="h-4 w-8" />
            <Skeleton className="h-4 flex-1" />
            <Skeleton className="h-4 w-16" />
          </div>
        ))}
      </div>
      <span className="sr-only">…</span>
    </div>
  );
}
