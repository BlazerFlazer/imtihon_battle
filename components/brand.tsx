import { APP_NAME } from '@/lib/shared/constants';
import { cn } from '@/lib/utils';

/** The square mark: the initials on lime. Also the favicon's shape. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'grid size-9 shrink-0 place-items-center rounded-sm bg-primary title text-lg text-primary-foreground',
        className,
      )}
    >
      IB
    </span>
  );
}

export function Brand({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <BrandMark />
      <span className="title text-lg whitespace-nowrap sm:text-xl">{APP_NAME}</span>
    </span>
  );
}
