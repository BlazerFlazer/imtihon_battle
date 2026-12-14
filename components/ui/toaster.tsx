'use client';

import { useTheme } from 'next-themes';
import { Toaster as SonnerToaster } from 'sonner';

export { toast } from 'sonner';

export function Toaster() {
  const { resolvedTheme } = useTheme();

  return (
    <SonnerToaster
      theme={resolvedTheme === 'dark' ? 'dark' : 'light'}
      position="top-center"
      toastOptions={{
        classNames: {
          toast:
            'rounded-button! border! border-border! bg-card! text-card-foreground! shadow-lg! font-sans! gap-3!',
          title: 'font-bold! text-sm!',
          description: 'text-muted-foreground! text-sm!',
          success: '[&_[data-icon]]:text-success!',
          error: '[&_[data-icon]]:text-error!',
          warning: '[&_[data-icon]]:text-warning!',
        },
      }}
    />
  );
}
