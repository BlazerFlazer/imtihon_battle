'use client';

import { ContextMenu as ContextMenuPrimitive } from 'radix-ui';
import { useState, type ComponentType, type ReactNode } from 'react';
import type { IconProps } from '@/components/icons';
import { useHaptics } from '@/lib/haptics/context';
import { cn } from '@/lib/utils';

export interface PressMenuItem {
  label: string;
  icon?: ComponentType<IconProps>;
  onSelect: () => void;
  disabled?: boolean;
}

/**
 * A context menu on a row: right click on the website, a long press in the Mini App and on
 * phones (Radix handles both, and the menu key on a keyboard). While it is open the row lifts
 * and grows a little above everything else, the rest of the page blurs, and the menu grows out
 * of the point that was pressed.
 */
export function PressMenu({
  items,
  label,
  children,
  className,
}: {
  items: PressMenuItem[];
  /** Name of the menu for screen readers, e.g. the player's name. */
  label: string;
  children: ReactNode;
  className?: string;
}) {
  const haptics = useHaptics();
  const [open, setOpen] = useState(false);

  return (
    <ContextMenuPrimitive.Root
      onOpenChange={(next) => {
        if (next) haptics.impact('medium');
        setOpen(next);
      }}
    >
      {open ? (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-40 animate-overlay-in bg-[rgb(11_31_21/0.24)] backdrop-blur-[3px]"
        />
      ) : null}
      <ContextMenuPrimitive.Trigger
        className={cn(
          'relative block select-none [-webkit-touch-callout:none]',
          'transition-transform duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none',
          'data-[state=open]:z-50 data-[state=open]:scale-[1.02] data-[state=open]:bg-background motion-reduce:data-[state=open]:scale-100',
          className,
        )}
      >
        {children}
      </ContextMenuPrimitive.Trigger>
      <ContextMenuPrimitive.Portal>
        <ContextMenuPrimitive.Content
          aria-label={label}
          className={cn(
            'menu-grow z-50 min-w-56 overflow-hidden rounded-card border-2 border-border-strong bg-background p-1 text-foreground',
            'origin-(--radix-context-menu-content-transform-origin)',
          )}
        >
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <ContextMenuPrimitive.Item
                key={item.label}
                disabled={item.disabled}
                onSelect={() => {
                  haptics.selection();
                  item.onSelect();
                }}
                className={cn(
                  'flex min-h-11 cursor-pointer items-center gap-3 rounded-sm px-3 text-base font-semibold outline-none',
                  'data-disabled:cursor-not-allowed data-disabled:opacity-40 data-highlighted:bg-surface-2',
                )}
              >
                {Icon ? <Icon className="size-5 shrink-0" /> : null}
                {item.label}
              </ContextMenuPrimitive.Item>
            );
          })}
        </ContextMenuPrimitive.Content>
      </ContextMenuPrimitive.Portal>
    </ContextMenuPrimitive.Root>
  );
}
