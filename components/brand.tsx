import { Swords } from 'lucide-react';
import { APP_NAME } from '@/lib/shared/constants';
import { cn } from '@/lib/utils';

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'grid size-9 place-items-center rounded-field bg-gradient-primary text-primary-foreground shadow-[0_3px_0_0_var(--primary-edge)]',
        className,
      )}
    >
      <Swords className="size-5" strokeWidth={2.5} />
    </span>
  );
}

export function Brand({ className }: { className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <BrandMark />
      <span className="text-base font-extrabold tracking-tight">{APP_NAME}</span>
    </span>
  );
}
