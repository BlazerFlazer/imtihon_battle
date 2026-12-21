'use client';

import { useTranslations } from 'next-intl';
import { Dialog as DialogPrimitive } from 'radix-ui';
import { useCallback, useState, type ComponentProps, type HTMLAttributes } from 'react';
import { recentPress } from '@/lib/client/press-origin';
import { X } from '@/components/icons';
import { cn } from '@/lib/utils';

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;
export const DialogClose = DialogPrimitive.Close;

export function DialogContent({
  className,
  children,
  closeLabel,
  style,
  ...props
}: ComponentProps<typeof DialogPrimitive.Content> & { closeLabel?: string }) {
  const t = useTranslations('common');
  // Grow out of the button that opened the dialog: the transform origin is the press point,
  // in the content's own (untransformed, centred) box.
  const [origin, setOrigin] = useState<string | undefined>(undefined);
  const measure = useCallback((node: HTMLDivElement | null) => {
    if (!node) return;
    const press = recentPress();
    if (!press) return;
    const left = window.innerWidth / 2 - node.offsetWidth / 2;
    const top = window.innerHeight / 2 - node.offsetHeight / 2;
    setOrigin(`${Math.round(press.x - left)}px ${Math.round(press.y - top)}px`);
  }, []);
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay
        className={cn(
          'fixed inset-0 z-50 bg-[rgb(11_31_21/0.56)] backdrop-blur-[3px]',
          'data-[state=closed]:animate-overlay-out data-[state=open]:animate-overlay-in',
        )}
      />
      <DialogPrimitive.Content
        ref={measure}
        style={origin ? { transformOrigin: origin, ...style } : style}
        data-origin={origin ? '' : undefined}
        className={cn(
          'fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2',
          // A separate object over the page: 2px outline, 8px corners, no shadow.
          'max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-card border-2 border-border-strong bg-background p-6 text-foreground outline-none',
          'data-[state=closed]:animate-dialog-out data-[state=open]:animate-dialog-in data-origin:data-[state=open]:animate-dialog-grow',
          className,
        )}
        {...props}
      >
        {children}
        <DialogPrimitive.Close
          className={cn(
            'absolute top-2 right-2 grid size-11 cursor-pointer place-items-center rounded-button text-ink-soft',
            'transition-colors hover:bg-surface-2 hover:text-foreground',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
          )}
          aria-label={closeLabel ?? t('close')}
        >
          <X className="size-5" />
        </DialogPrimitive.Close>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}

export function DialogHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn('flex flex-col gap-2 pr-12', className)} {...props} />;
}

export function DialogFooter({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('mt-6 flex flex-col-reverse gap-4 sm:flex-row sm:justify-end', className)}
      {...props}
    />
  );
}

export function DialogTitle({ className, ...props }: ComponentProps<typeof DialogPrimitive.Title>) {
  return <DialogPrimitive.Title className={cn('title text-2xl', className)} {...props} />;
}

export function DialogDescription({
  className,
  ...props
}: ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description className={cn('text-base text-ink-soft', className)} {...props} />
  );
}
