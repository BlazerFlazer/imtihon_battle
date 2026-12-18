'use client';

import { Toaster as SonnerToaster } from 'sonner';

export { toast } from 'sonner';

/**
 * Toasts: a white slip with a 2px outline and 4px corners, no shadow. They come up from the
 * bottom and stack; a sideways swipe throws one away. Motion itself is Sonner's. Inside a dark
 * screen (the Mini App in Telegram's dark theme) the tokens switch, so do the toasts.
 */
export function Toaster() {
  return (
    <SonnerToaster
      theme="light"
      position="bottom-center"
      // Clears the fixed answer bar at the bottom of the test and the Mini App's bottom edge.
      offset={{ bottom: 104 }}
      mobileOffset={{ bottom: 112 }}
      gap={8}
      visibleToasts={3}
      swipeDirections={['left', 'right']}
      toastOptions={{
        duration: 3200,
        classNames: {
          toast:
            'rounded-button! border-2! border-border-strong! bg-background! text-foreground! shadow-none! font-sans! gap-4!',
          title: 'font-semibold! text-sm!',
          description: 'text-ink-soft! text-sm!',
          success: '[&_[data-icon]]:text-success-ink!',
          error: '[&_[data-icon]]:text-error-ink!',
          warning: '[&_[data-icon]]:text-warning-ink!',
        },
      }}
    />
  );
}
