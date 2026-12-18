import { Skeleton } from '@/components/ui/skeleton';

/** The question, sketched: keeps the catalog skeleton from flashing before a test. */
export default function Loading() {
  return (
    <div className="flex min-h-dvh flex-col" role="status" aria-busy="true">
      <div className="border-b border-border">
        <div className="mx-auto flex h-16 w-full max-w-3xl items-center gap-4 px-4">
          <Skeleton className="h-2 flex-1" />
        </div>
      </div>
      <div data-test-sheet="" className="mx-auto flex w-full max-w-3xl flex-col gap-3 px-4 pt-14">
        <Skeleton className="h-7 w-5/6" />
        <Skeleton className="h-7 w-1/2" />
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="mt-3 h-16 w-full" />
        ))}
      </div>
    </div>
  );
}
