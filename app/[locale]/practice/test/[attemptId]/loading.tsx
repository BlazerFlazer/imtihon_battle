import { Skeleton } from '@/components/ui/skeleton';

/** The question sheet, sketched: keeps the catalog skeleton from flashing before a test. */
export default function Loading() {
  return (
    <div
      className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col gap-6 px-4 pt-6"
      role="status"
      aria-busy="true"
    >
      <Skeleton className="h-3 w-full rounded-full" />
      <div
        data-test-sheet=""
        className="flex flex-col gap-4 rounded-card border border-border bg-card py-8 pr-6 pl-14"
      >
        <Skeleton className="h-6 w-5/6 rounded-full" />
        <Skeleton className="h-6 w-1/2 rounded-full" />
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="mt-2 h-10 w-full rounded-full" />
        ))}
      </div>
    </div>
  );
}
