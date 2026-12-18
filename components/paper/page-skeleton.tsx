import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

/**
 * Loading pages in the shape of what is coming, sketched in pencil: a title, then either a grid
 * of cards (catalog), rows (rankings, admin tables) or a profile sheet. The real page then
 * develops out of a light blur (AppShell's `animate-unblur`) instead of popping in.
 */
export function PageSkeleton({
  variant,
  className,
}: {
  variant: 'cards' | 'list' | 'profile';
  className?: string;
}) {
  return (
    <div className={cn('flex flex-col gap-6', className)} role="status" aria-busy="true">
      <div className="flex flex-col gap-3">
        <Skeleton className="h-9 w-2/3 max-w-sm rounded-full" />
        <Skeleton className="h-5 w-1/2 max-w-xs rounded-full" />
      </div>
      {variant === 'cards' ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="flex flex-col gap-3 rounded-card border border-border p-5">
              <Skeleton className="size-10 rounded-[8px]" />
              <Skeleton className="h-5 w-3/4 rounded-full" />
              <Skeleton className="h-4 w-1/2 rounded-full" />
            </div>
          ))}
        </div>
      ) : variant === 'list' ? (
        <div className="flex flex-col divide-y divide-dashed divide-border rounded-card border border-border">
          {Array.from({ length: 8 }, (_, index) => (
            <div key={index} className="flex items-center gap-4 px-4 py-3.5">
              <Skeleton className="size-6 rounded-full" />
              <Skeleton className="size-10 rounded-full" />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-4 w-2/5 rounded-full" />
                <Skeleton className="h-3 w-1/4 rounded-full" />
              </div>
              <Skeleton className="h-6 w-14 rounded-full" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[1fr_1.4fr]">
          <div className="flex flex-col items-center gap-3 rounded-card border border-border p-6">
            <Skeleton className="size-24 rounded-full" />
            <Skeleton className="h-6 w-1/2 rounded-full" />
            <Skeleton className="h-4 w-1/3 rounded-full" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            {Array.from({ length: 4 }, (_, index) => (
              <div
                key={index}
                className="flex flex-col gap-2 rounded-card border border-border p-4"
              >
                <Skeleton className="h-3 w-1/2 rounded-full" />
                <Skeleton className="h-8 w-2/3 rounded-full" />
              </div>
            ))}
          </div>
        </div>
      )}
      <span className="sr-only">…</span>
    </div>
  );
}
