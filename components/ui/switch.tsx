'use client';

import { Switch as SwitchPrimitive } from 'radix-ui';
import type { ComponentProps } from 'react';
import { useHaptics } from '@/lib/haptics/context';
import { cn } from '@/lib/utils';

export function Switch({
  className,
  onCheckedChange,
  ...props
}: ComponentProps<typeof SwitchPrimitive.Root>) {
  const haptics = useHaptics();

  return (
    <SwitchPrimitive.Root
      className={cn(
        // A 48 × 28 rectangle; on, it fills with lime and the square knob slides across.
        'group/switch peer inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-sm p-0.5 outline-none',
        'border-2 border-border-strong bg-background transition-colors duration-150 ease-out data-[state=checked]:bg-primary',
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
      <SwitchPrimitive.Thumb
        className={cn(
          'pointer-events-none block size-5 rounded-xs bg-foreground',
          // A springy slide, and the knob squashes a little while it is pressed.
          'transition-transform duration-200 ease-[cubic-bezier(0.34,1.4,0.64,1)] data-[state=checked]:translate-x-5',
          'group-active/switch:scale-x-[1.2]',
        )}
      />
    </SwitchPrimitive.Root>
  );
}
