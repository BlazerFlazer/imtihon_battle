'use client';

import { Monitor, Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

const options = [
  { value: 'light', label: 'Yorugʻ', icon: Sun },
  { value: 'dark', label: 'Tungi', icon: Moon },
  { value: 'system', label: 'Tizim', icon: Monitor },
] as const;

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  // The chosen theme is only known on the client; avoid a hydration mismatch.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <div
      role="group"
      aria-label="Rang mavzusi"
      className={cn('inline-flex h-11 items-center gap-0.5 rounded-button bg-muted p-1', className)}
    >
      {options.map(({ value, label, icon: Icon }) => {
        const active = mounted && theme === value;
        return (
          <button
            key={value}
            type="button"
            aria-pressed={active}
            aria-label={label}
            title={label}
            onClick={() => setTheme(value)}
            className={cn(
              'grid h-9 w-11 cursor-pointer place-items-center rounded-field text-muted-foreground transition-colors duration-150',
              'hover:text-foreground focus-visible:outline-3 focus-visible:outline-ring focus-visible:outline-solid',
              active && 'bg-card text-foreground shadow-sm',
            )}
          >
            <Icon className="size-4" />
          </button>
        );
      })}
    </div>
  );
}
