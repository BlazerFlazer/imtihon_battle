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
        'border-2 border-border-strong bg-paper-2 transition-colors duration-200 ease-out data-[state=checked]:bg-primary',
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
          'pointer-events-none block size-5 rounded-full border-2 border-border-strong bg-paper',
          'transition-transform duration-200 ease-out-soft data-[state=checked]:translate-x-5',
        )}
      />
    </SwitchPrimitive.Root>
  );
}
