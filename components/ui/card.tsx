import type { ElementType, HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

/*
 * Only for things that really are separate objects (a question, a player in the lobby). Lists,
 * sections and tables use rules instead (`rule`, `divide-y`, the Table component).
 */
interface CardProps extends HTMLAttributes<HTMLElement> {
  /** Element to render, `div` by default (`section`, `article`, `li`…). */
  as?: ElementType;
  /** sheet: a 1px hairline · outlined / sticker: a 2px outline in the text colour. */
  variant?: 'sheet' | 'outlined' | 'sticker';
  /** Former options, ignored: nothing is tilted or taped any more. */
  tilt?: 'left' | 'right';
  tape?: boolean;
}

export function Card({
  as: Tag = 'div',
  className,
  variant = 'sheet',
  tilt: _tilt,
  tape: _tape,
  children,
  ...props
}: CardProps) {
  return (
    <Tag
      className={cn(
        'relative rounded-card bg-card text-card-foreground',
        variant === 'sheet' ? 'border border-border' : 'border-2 border-border-strong',
        className,
      )}
      {...props}
    >
      {children}
    </Tag>
  );
}

/** Former decoration; renders nothing. Remove call sites as screens are redrawn. */
export function Tape(_props: { className?: string }) {
  return null;
}

export function CardHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('flex flex-col gap-2 p-6 pb-0', className)} {...props} />;
}

export function CardTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={cn('text-lg', className)} {...props} />;
}

export function CardDescription({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn('text-sm text-ink-soft', className)} {...props} />;
}

export function CardContent({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('p-6', className)} {...props} />;
}

export function CardFooter({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('flex items-center gap-4 p-6 pt-0', className)} {...props} />;
}
