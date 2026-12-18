'use client';

import { motion, useReducedMotion } from 'framer-motion';
import { Monitor, Moon, Sun } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useTheme } from 'next-themes';
import { useEffect, useState, type MouseEvent } from 'react';
import { inkThemeSwap } from '@/lib/client/ink-theme';
import { spring } from '@/lib/motion';
import { cn } from '@/lib/utils';

const options = [
  { value: 'light', icon: Sun },
  { value: 'dark', icon: Moon },
  { value: 'system', icon: Monitor },
] as const;

function resolve(value: string): 'light' | 'dark' {
  if (value === 'system')
    return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  return value === 'dark' ? 'dark' : 'light';
}

/**
 * Day paper / night desk / system. The chosen tab slides under the icons, and the new theme
 * spreads over the page as ink from the button that was pressed.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const reduce = useReducedMotion();
  const t = useTranslations('common.theme');
  // The chosen theme is only known on the client; avoid a hydration mismatch.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const choose = (value: string, event: MouseEvent<HTMLButtonElement>) => {
    if (value === theme) return;
    const next = resolve(value);
    if (next === resolvedTheme) {
      setTheme(value);
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    inkThemeSwap({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }, next, () =>
      setTheme(value),
    );
  };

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
            onClick={(event) => choose(value, event)}
            className={cn(
              'relative grid h-9 w-11 cursor-pointer place-items-center rounded-field text-muted-foreground transition-colors duration-150',
              'hover:text-foreground focus-visible:outline-3 focus-visible:outline-ring focus-visible:outline-solid',
              active && 'text-foreground',
            )}
          >
            {active ? (
              <motion.span
                layoutId="theme-toggle-pill"
                transition={reduce ? { duration: 0 } : spring.snappy}
                className="absolute inset-0 rounded-field bg-card shadow-sm"
                aria-hidden="true"
              />
            ) : null}
            <Icon className="relative size-4" />
          </button>
        );
      })}
    </div>
  );
}
