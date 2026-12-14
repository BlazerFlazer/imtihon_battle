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
        // 44px wide target, 28px tall track.
        'peer inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full p-0.5 outline-none',
        'bg-input transition-colors duration-200 ease-out data-[state=checked]:bg-primary',
        'focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
        'disabled:cursor-not-allowed disabled:opacity-50',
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
          'pointer-events-none block size-6 rounded-full bg-white shadow-[0_1px_3px_rgb(0_0_0/0.25)]',
          'transition-transform duration-200 ease-out-soft data-[state=checked]:translate-x-5',
        )}
      />
    </SwitchPrimitive.Root>
  );
}
