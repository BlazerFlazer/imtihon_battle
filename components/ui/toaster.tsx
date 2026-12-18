'use client';

import { useTheme } from 'next-themes';
import { Toaster as SonnerToaster } from 'sonner';

export { toast } from 'sonner';

/**
 * Toasts are little paper slips: an ink border and a hard shadow, like the buttons. They come up
 * from the bottom and pile into a stack (the ones behind smaller and fainter); hovering the stack
 * fans it out into a list, and a sideways swipe throws one away. Motion itself is Sonner's.
 */
export function Toaster() {
  const { resolvedTheme } = useTheme();

  return (
    <SonnerToaster
      theme={resolvedTheme === 'dark' ? 'dark' : 'light'}
      position="bottom-center"
      // Clears the fixed answer bar at the bottom of the test and the Mini App's bottom edge.
      offset={{ bottom: 104 }}
      mobileOffset={{ bottom: 112 }}
      gap={10}
      visibleToasts={3}
      swipeDirections={['left', 'right']}
      toastOptions={{
        duration: 3200,
        classNames: {
          toast:
            'rounded-button! border-2! border-edge! bg-card! text-card-foreground! shadow-[0_4px_0_var(--edge)]! font-sans! gap-3! bg-[image:var(--noise-paper)]!',
          title: 'font-bold! text-sm!',
          description: 'text-muted-foreground! text-sm!',
          success: '[&_[data-icon]]:text-success-ink!',
          error: '[&_[data-icon]]:text-error-ink!',
          warning: '[&_[data-icon]]:text-warning!',
        },
      }}
    />
  );
}
