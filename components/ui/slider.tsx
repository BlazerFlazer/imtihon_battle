'use client';

import { Slider as SliderPrimitive } from 'radix-ui';
import { useRef, useState } from 'react';
import { useHaptics } from '@/lib/haptics/context';
import { cn } from '@/lib/utils';

/**
 * A slider whose square knob stretches while it is dragged (squash and stretch) and shows its
 * value in a tag above it. Each step clicks in the Mini App. Pair it with a big AnimatedNumber
 * nearby for the odometer.
 */
export function Slider({
  value,
  onValueChange,
  onValueCommit,
  min,
  max,
  step = 1,
  label,
  format = String,
  disabled,
  className,
}: {
  value: number;
  onValueChange: (value: number) => void;
  onValueCommit?: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  label: string;
  format?: (value: number) => string;
  disabled?: boolean;
  className?: string;
}) {
  const haptics = useHaptics();
  const [dragging, setDragging] = useState(false);
  const last = useRef(value);

  return (
    <SliderPrimitive.Root
      value={[value]}
      min={min}
      max={max}
      step={step}
      disabled={disabled}
      onValueChange={([next]) => {
        if (next === undefined) return;
        if (next !== last.current) haptics.selection();
        last.current = next;
        onValueChange(next);
      }}
      onValueCommit={([next]) => {
        setDragging(false);
        if (next !== undefined) onValueCommit?.(next);
      }}
      onPointerDown={() => setDragging(true)}
      onPointerUp={() => setDragging(false)}
      className={cn(
        'relative flex h-11 w-full touch-none items-center select-none data-disabled:opacity-40',
        className,
      )}
    >
      <SliderPrimitive.Track className="relative h-2 grow overflow-hidden rounded-xs border-2 border-border-strong bg-background">
        <SliderPrimitive.Range className="absolute h-full bg-primary" />
      </SliderPrimitive.Track>
      <SliderPrimitive.Thumb
        aria-label={label}
        aria-valuetext={format(value)}
        className={cn(
          'group/thumb relative block size-6 cursor-grab rounded-xs border-2 border-forest bg-foreground outline-none active:cursor-grabbing',
          'transition-transform duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none',
          dragging && 'scale-x-[1.35] scale-y-[0.8] motion-reduce:scale-100',
          'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute bottom-full left-1/2 mb-3 -translate-x-1/2 rounded-xs bg-foreground px-2 py-1 data text-sm font-semibold whitespace-nowrap text-background',
            'origin-bottom transition-[opacity,scale] duration-150 ease-out',
            dragging
              ? 'scale-100 opacity-100'
              : 'scale-75 opacity-0 group-focus-visible/thumb:scale-100 group-focus-visible/thumb:opacity-100',
          )}
          // Counter the thumb's stretch, so the tag stays upright.
          style={dragging ? { transform: 'scaleX(0.74) scaleY(1.25)' } : undefined}
        >
          {format(value)}
        </span>
      </SliderPrimitive.Thumb>
    </SliderPrimitive.Root>
  );
}
