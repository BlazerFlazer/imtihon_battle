import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// Teach tailwind-merge about the custom radius tokens from globals.css.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      radius: ['field', 'button', 'card'],
    },
  },
});

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
