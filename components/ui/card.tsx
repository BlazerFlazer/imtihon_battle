import type { ElementType, HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

interface CardProps extends HTMLAttributes<HTMLElement> {
  /** Element to render, `div` by default (`section`, `article`, `li`…). */
  as?: ElementType;
  /** sheet: paper resting on paper · outlined: a printed box in ink · sticker: ink box with a hard shadow. */
  variant?: 'sheet' | 'outlined' | 'sticker';
  /** Slightly turned, like a sheet stuck on the desk. */
  tilt?: 'left' | 'right';
  /** A strip of tape across the top edge. */
  tape?: boolean;
}

export function Card({
  as: Tag = 'div',
  className,
  variant = 'sheet',
  tilt,
  tape,
  children,
  ...props
}: CardProps) {
  return (
    <Tag
      className={cn(
        'relative rounded-card bg-card text-card-foreground',
        variant === 'sheet' && 'border border-border shadow-md',
        variant === 'outlined' && 'border-2 border-border-strong',
        variant === 'sticker' && 'border-2 border-edge shadow-(--elev-sticker)',
        tilt === 'left' && 'md:-rotate-1',
        tilt === 'right' && 'md:rotate-1',
        className,
      )}
      {...props}
    >
      {tape ? <Tape /> : null}
      {children}
    </Tag>
  );
}

/** Translucent masking tape; place inside a relatively positioned box. */
export function Tape({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute -top-3 left-1/2 z-10 h-6 w-24 -translate-x-1/2 -rotate-2 bg-marker/55 fill-grain [--fill:linear-gradient(rgb(255_228_92/0.55),rgb(255_228_92/0.55))] [clip-path:polygon(2%_0,98%_6%,100%_100%,0_94%)]',
        className,
      )}
    />
  );
}

export function CardHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('flex flex-col gap-1.5 p-6 pb-0', className)} {...props} />;
}

export function CardTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={cn('text-lg font-bold', className)} {...props} />;
}

export function CardDescription({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn('text-sm text-muted-foreground', className)} {...props} />;
}

export function CardContent({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('p-6', className)} {...props} />;
}

export function CardFooter({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('flex items-center gap-3 p-6 pt-0', className)} {...props} />;
}
