import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// Teach tailwind-merge about the custom tokens from globals.css. Texture utilities set
// background-image, so they must not be mistaken for (and dropped next to) a background colour.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      radius: ['field', 'button', 'card'],
    },
    classGroups: {
      'bg-image': [
        'bg-grid',
        'bg-ruled',
        'bg-margin',
        'bg-lines',
        'bg-dots',
        'bg-halftone',
        'bg-fluted',
        'bg-contour',
        'bg-thermal',
        'bg-iridescent',
        'bg-hand-underline',
        'bg-gradient-primary',
        'bg-gradient-pro',
      ],
    },
  },
});

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}
