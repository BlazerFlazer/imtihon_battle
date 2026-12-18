'use client';

import { Tabs as TabsPrimitive } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export const Tabs = TabsPrimitive.Root;

export function TabsList({ className, ...props }: ComponentProps<typeof TabsPrimitive.List>) {
  return (
    <TabsPrimitive.List
      // Words on a full-width rule; the active one stands on a 3px bar in the text colour.
      className={cn(
        'inline-flex h-12 max-w-full items-stretch gap-6 border-b border-border',
        className,
      )}
      {...props}
    />
  );
}

export function TabsTrigger({ className, ...props }: ComponentProps<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      className={cn(
        'relative -mb-px inline-flex min-w-11 cursor-pointer items-center justify-center gap-2 border-b-[3px] border-transparent text-sm font-semibold whitespace-nowrap text-ink-soft',
        'transition-[color,border-color] duration-150 ease-out outline-none',
        'hover:text-foreground',
        'data-[state=active]:border-border-strong data-[state=active]:text-foreground',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
        '[&_svg]:size-4 [&_svg]:shrink-0',
        className,
      )}
      {...props}
    />
  );
}

export function TabsContent({ className, ...props }: ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      className={cn('mt-6 outline-none data-[state=active]:animate-pop-in', className)}
      {...props}
    />
  );
}
