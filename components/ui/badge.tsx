import { cva, type VariantProps } from 'class-variance-authority';
import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

const badgeVariants = cva(
  // Rubber stamps: an outline in the stamp colour on a light wash, slightly uneven.
  'inline-flex h-6 items-center gap-1 rounded-[5px] border-[1.5px] px-2 text-xs font-bold whitespace-nowrap [&_svg]:size-3.5 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'border-primary-ink/70 bg-primary-soft text-primary-ink',
        neutral: 'border-ink/30 bg-muted text-muted-foreground',
        success: 'border-success-ink/70 bg-success-soft text-success-ink',
        warning: 'border-warning-ink/60 bg-warning-soft text-warning-ink',
        error: 'border-error-ink/70 bg-error-soft text-error-ink',
        outline: 'border-border-strong text-foreground',
        pro: 'border-edge fill-grain text-pro-foreground [--fill:var(--iridescent)]',
      },
    },
    defaultVariants: { variant: 'default' },
  },
);

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
