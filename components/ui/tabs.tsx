'use client';

import { Tabs as TabsPrimitive } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/utils';

export const Tabs = TabsPrimitive.Root;

export function TabsList({ className, ...props }: ComponentProps<typeof TabsPrimitive.List>) {
  return (
    <TabsPrimitive.List
      // Index dividers: tabs stand on a ruled baseline; the active one is a raised sheet.
      className={cn(
        'inline-flex h-12 max-w-full items-end gap-0.5 border-b-2 border-border-strong',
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
        'relative -mb-0.5 inline-flex h-11 min-w-11 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-t-button border-2 border-b-0 border-transparent px-2 text-sm font-bold whitespace-nowrap text-muted-foreground',
        'transition-[color,background-color,border-color] duration-150 ease-out outline-none',
        'hover:bg-paper-2 hover:text-foreground',
        'data-[state=active]:border-border-strong data-[state=active]:bg-card data-[state=active]:text-foreground',
        // The active tab covers the baseline so it reads as one sheet with the content.
        "data-[state=active]:after:absolute data-[state=active]:after:inset-x-0 data-[state=active]:after:-bottom-0.5 data-[state=active]:after:h-0.5 data-[state=active]:after:bg-card data-[state=active]:after:content-['']",
        'focus-visible:outline-3 focus-visible:outline-offset-1 focus-visible:outline-ring focus-visible:outline-solid',
        '[&_svg]:size-3.5 [&_svg]:shrink-0',
        className,
      )}
      {...props}
    />
  );
}

export function TabsContent({ className, ...props }: ComponentProps<typeof TabsPrimitive.Content>) {
  return (
    <TabsPrimitive.Content
      className={cn('mt-4 outline-none data-[state=active]:animate-pop-in', className)}
      {...props}
    />
  );
}
