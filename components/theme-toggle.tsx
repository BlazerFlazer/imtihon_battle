'use client';

import { Monitor, Moon, Sun } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';

const options = [
  { value: 'light', icon: Sun },
  { value: 'dark', icon: Moon },
  { value: 'system', icon: Monitor },
] as const;

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  const t = useTranslations('common.theme');
  // The chosen theme is only known on the client; avoid a hydration mismatch.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <div
      role="group"
      aria-label={t('group')}
      className={cn('inline-flex h-11 items-center gap-0.5 rounded-button bg-muted p-1', className)}
    >
      {options.map(({ value, icon: Icon }) => {
        const label = t(value);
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
