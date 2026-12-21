'use client';

import { Tooltip as TooltipPrimitive } from 'radix-ui';
import { useState, type ComponentProps, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

export const TooltipProvider = TooltipPrimitive.Provider;
export const Tooltip = TooltipPrimitive.Root;
export const TooltipTrigger = TooltipPrimitive.Trigger;

/**
 * The bubble: appears after 400 ms (set on the provider), grows out of the element, and leaves
 * at once. Ink on white, white on forest.
 */
export function TooltipContent({
  className,
  sideOffset = 8,
  children,
  ...props
}: ComponentProps<typeof TooltipPrimitive.Content>) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        sideOffset={sideOffset}
        className={cn(
          'tooltip-grow z-50 max-w-64 rounded-sm bg-foreground px-4 py-2 text-sm font-medium text-background',
          className,
        )}
        {...props}
      >
        {children}
        <TooltipPrimitive.Arrow className="fill-foreground" />
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  );
}

/**
 * A tooltip that also works on touch screens: a tap opens it (and a second tap or a tap
 * elsewhere closes it), since there is no hover there. Use it on badges, titles and stats.
 */
export function Hint({
  content,
  children,
  side,
}: {
  content: ReactNode;
  /** One focusable element (a button or a link). */
  children: ReactNode;
  side?: ComponentProps<typeof TooltipPrimitive.Content>['side'];
}) {
  const [open, setOpen] = useState(false);
  const [touch, setTouch] = useState(false);

  return (
    <TooltipPrimitive.Root open={open} onOpenChange={(next) => !touch && setOpen(next)}>
      <TooltipPrimitive.Trigger
        asChild
        onPointerDown={(event) => setTouch(event.pointerType !== 'mouse')}
        onClick={() => {
          if (touch) setOpen((value) => !value);
        }}
        onBlur={() => setOpen(false)}
      >
        {children}
      </TooltipPrimitive.Trigger>
      <TooltipContent
        side={side}
        onPointerDownOutside={() => setOpen(false)}
        onEscapeKeyDown={() => setOpen(false)}
      >
        {content}
      </TooltipContent>
    </TooltipPrimitive.Root>
  );
}
