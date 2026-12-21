'use client';

import { Switch as SwitchPrimitive } from 'radix-ui';
import type { ComponentProps } from 'react';
import { useHaptics } from '@/lib/haptics/context';
import { cn } from '@/lib/utils';

/**
 * A 48 × 28 switch. Pressed, the square knob stretches towards where it will go; released, it
 * springs across with a small overshoot, and the lime fill spreads out from under it.
 */
export function Switch({
  className,
  onCheckedChange,
  ...props
}: ComponentProps<typeof SwitchPrimitive.Root>) {
  const haptics = useHaptics();

  return (
    <SwitchPrimitive.Root
      className={cn(
        'group/switch peer relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center overflow-hidden rounded-sm p-0.5 outline-none',
        'border-2 border-border-strong bg-background',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
        'disabled:cursor-not-allowed disabled:opacity-40',
        className,
      )}
      onCheckedChange={(checked) => {
        haptics.selection();
        onCheckedChange?.(checked);
      }}
      {...props}
    >
      {/* The fill: a circle that grows from the knob's end position. */}
      <span
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-0 bg-primary',
          'transition-[clip-path] duration-300 ease-out motion-reduce:transition-opacity',
          '[clip-path:circle(0%_at_calc(100%-12px)_50%)] group-data-[state=checked]/switch:[clip-path:circle(150%_at_calc(100%-12px)_50%)]',
          'motion-reduce:opacity-0 motion-reduce:[clip-path:none] motion-reduce:group-data-[state=checked]/switch:opacity-100',
        )}
      />
      <SwitchPrimitive.Thumb
        className={cn(
          'pointer-events-none relative block h-5 w-5 rounded-xs bg-foreground',
          'transition-[translate,width,margin] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none',
          'data-[state=checked]:translate-x-5',
          // Stretch while pressed: towards the right when off, towards the left when on.
          'group-active/switch:w-7 group-active/switch:data-[state=checked]:-ml-2 motion-reduce:group-active/switch:w-5 motion-reduce:group-active/switch:data-[state=checked]:ml-0',
        )}
      />
    </SwitchPrimitive.Root>
  );
}
