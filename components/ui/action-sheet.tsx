'use client';

import {
  AnimatePresence,
  motion,
  useDragControls,
  useReducedMotion,
  type PanInfo,
} from 'framer-motion';
import { useTranslations } from 'next-intl';
import { Dialog as DialogPrimitive } from 'radix-ui';
import { useEffect, type ComponentType, type ReactNode } from 'react';
import type { IconProps } from '@/components/icons';
import { useHaptics } from '@/lib/haptics/context';
import { exit, spring, tween } from '@/lib/motion';
import { cn } from '@/lib/utils';

export interface SheetAction {
  label: string;
  icon?: ComponentType<IconProps>;
  onSelect: () => void;
  tone?: 'default' | 'destructive';
  disabled?: boolean;
}

/** A flick down faster than this (px/s), or a drag past this distance, closes the sheet. */
const FLING_VELOCITY = 500;
const CLOSE_DISTANCE = 120;

/**
 * The sheet that slides up from the bottom with a spring ("…" on a question in the Mini App
 * and on phones). The page dims behind it; it closes on Esc, a tap outside, the separate
 * "Bekor qilish" block or a flick down, judged by the finger's speed as well as distance.
 * Focus stays inside while it is open (Radix Dialog).
 */
export function ActionSheet({
  open,
  onOpenChange,
  title,
  description,
  actions,
  cancelLabel,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  actions: SheetAction[];
  cancelLabel?: string;
  /** Extra content above the actions. */
  children?: ReactNode;
}) {
  const t = useTranslations('common');
  const reduce = useReducedMotion();
  const haptics = useHaptics();
  const drag = useDragControls();

  useEffect(() => {
    if (open) haptics.impact('light');
  }, [open, haptics]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.velocity.y > FLING_VELOCITY || info.offset.y > CLOSE_DISTANCE) onOpenChange(false);
  };

  const choose = (action: SheetAction) => {
    haptics.selection();
    onOpenChange(false);
    action.onSelect();
  };

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open ? (
          <DialogPrimitive.Portal forceMount>
            <DialogPrimitive.Overlay asChild forceMount>
              <motion.div
                className="fixed inset-0 z-50 bg-[rgb(11_31_21/0.56)]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1, transition: tween() }}
                exit={{ opacity: 0, transition: exit() }}
              />
            </DialogPrimitive.Overlay>
            <DialogPrimitive.Content asChild forceMount>
              <motion.div
                className="fixed inset-x-0 bottom-0 z-50 mx-auto flex w-full max-w-lg flex-col gap-2 px-2 pb-[max(env(safe-area-inset-bottom),0.5rem)] outline-none"
                initial={reduce ? { opacity: 0 } : { y: '100%' }}
                animate={reduce ? { opacity: 1 } : { y: 0, transition: spring.smooth }}
                exit={
                  reduce
                    ? { opacity: 0, transition: exit() }
                    : { y: '100%', transition: exit(0.28) }
                }
                drag={reduce ? false : 'y'}
                dragListener={false}
                dragControls={drag}
                dragConstraints={{ top: 0, bottom: 0 }}
                dragElastic={{ top: 0.05, bottom: 0.9 }}
                onDragEnd={onDragEnd}
              >
                <div className="overflow-hidden rounded-card border-2 border-border-strong bg-background text-foreground">
                  <div
                    className="flex cursor-grab touch-none flex-col items-center gap-3 px-6 pt-2 pb-4 active:cursor-grabbing"
                    onPointerDown={(event) => drag.start(event)}
                  >
                    <span aria-hidden="true" className="h-1 w-10 rounded-full bg-border-strong" />
                    <div className="w-full">
                      <DialogPrimitive.Title className="title text-xl">
                        {title}
                      </DialogPrimitive.Title>
                      {description ? (
                        <DialogPrimitive.Description className="mt-1 text-sm text-ink-soft">
                          {description}
                        </DialogPrimitive.Description>
                      ) : (
                        <DialogPrimitive.Description className="sr-only">
                          {title}
                        </DialogPrimitive.Description>
                      )}
                    </div>
                  </div>
                  {children ? <div className="px-6 pb-4">{children}</div> : null}
                  <ul className="border-t border-border">
                    {actions.map((action) => {
                      const Icon = action.icon;
                      return (
                        <li key={action.label} className="border-b border-border last:border-b-0">
                          <button
                            type="button"
                            disabled={action.disabled}
                            onClick={() => choose(action)}
                            className={cn(
                              'flex min-h-14 w-full cursor-pointer items-center gap-4 px-6 text-left text-base font-semibold',
                              'transition-colors hover:bg-surface-2 focus-visible:bg-surface-2 focus-visible:outline-none',
                              'active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40',
                              action.tone === 'destructive' && 'text-destructive',
                            )}
                          >
                            {Icon ? <Icon className="size-5 shrink-0" /> : null}
                            {action.label}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
                <DialogPrimitive.Close
                  className={cn(
                    'min-h-14 w-full cursor-pointer rounded-card border-2 border-border-strong bg-background text-base font-bold text-foreground',
                    'transition-colors hover:bg-surface-2',
                    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
                  )}
                >
                  {cancelLabel ?? t('cancel')}
                </DialogPrimitive.Close>
              </motion.div>
            </DialogPrimitive.Content>
          </DialogPrimitive.Portal>
        ) : null}
      </AnimatePresence>
    </DialogPrimitive.Root>
  );
}
