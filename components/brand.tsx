import { Swords } from 'lucide-react';
import { APP_NAME } from '@/lib/shared/constants';
import { cn } from '@/lib/utils';

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'grid size-9 -rotate-3 place-items-center rounded-[8px] border-2 border-edge bg-gradient-primary text-primary-foreground shadow-[2px_2px_0_var(--edge)]',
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
      <span className="font-display text-[0.95rem] tracking-tight">{APP_NAME}</span>
    </span>
  );
}
