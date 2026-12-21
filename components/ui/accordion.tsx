'use client';

import { Accordion as AccordionPrimitive } from 'radix-ui';
import type { ReactNode } from 'react';
import { CaretDown } from '@/components/icons';
import { cn } from '@/lib/utils';

/**
 * Ruled sections that open one at a time (FAQ, topics of a subject, mistakes review). The panel
 * opens to its measured height, the caret turns, and the lines inside arrive one after another.
 */
export function Accordion({
  className,
  children,
  value,
  defaultValue,
  onValueChange,
}: {
  className?: string;
  children: ReactNode;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}) {
  return (
    <AccordionPrimitive.Root
      type="single"
      collapsible
      value={value}
      defaultValue={defaultValue}
      onValueChange={onValueChange}
      className={cn('border-t-2 border-border-strong', className)}
    >
      {children}
    </AccordionPrimitive.Root>
  );
}

export function AccordionItem({
  value,
  title,
  meta,
  children,
  className,
}: {
  value: string;
  title: ReactNode;
  /** Small data on the right of the heading (counts, percentages). */
  meta?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <AccordionPrimitive.Item value={value} className={cn('border-b border-border', className)}>
      <AccordionPrimitive.Header className="flex">
        <AccordionPrimitive.Trigger
          className={cn(
            'group/acc flex min-h-14 flex-1 cursor-pointer items-center gap-4 py-3 text-left text-lg font-semibold',
            'transition-colors hover:text-forest dark:hover:text-lime',
            'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
          )}
        >
          <span className="flex-1">{title}</span>
          {meta ? <span className="data text-sm text-ink-soft">{meta}</span> : null}
          <CaretDown
            aria-hidden="true"
            className="size-5 shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-data-[state=open]/acc:rotate-180 motion-reduce:transition-none"
          />
        </AccordionPrimitive.Trigger>
      </AccordionPrimitive.Header>
      <AccordionPrimitive.Content className="accordion-panel overflow-hidden">
        <div className="accordion-stagger flex flex-col gap-2 pb-5 text-base text-ink-soft">
          {children}
        </div>
      </AccordionPrimitive.Content>
    </AccordionPrimitive.Item>
  );
}
