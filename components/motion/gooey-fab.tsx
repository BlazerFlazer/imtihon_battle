'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { LogIn, Plus, Swords, Zap } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from '@/i18n/navigation';
import { useHaptics } from '@/lib/haptics/context';
import { spring } from '@/lib/motion';

const icons = { swords: Swords, login: LogIn, zap: Zap } as const;
const STEP = 60;

export interface FabAction {
  href: string;
  label: string;
  icon: keyof typeof icons;
}

/**
 * The phone "+" for the most common actions. Tapping it turns the plus into a cross while the
 * action buttons pull out of it like drops of ink (an SVG goo filter melts the blobs together
 * until they separate), each with its label. Shown below the `lg` breakpoint only, above the
 * bottom navigation. Reduced motion: the actions simply fade in where they belong.
 */
export function GooeyFab({ label, actions }: { label: string; actions: FabAction[] }) {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const haptics = useHaptics();
  const root = useRef<HTMLDivElement>(null);
  // Rendered into <body>: the page's <main> develops out of a blur (a filter), and a filtered
  // ancestor would pin this "fixed" button to the page instead of the screen.
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent | KeyboardEvent) => {
      if (
        event instanceof KeyboardEvent
          ? event.key === 'Escape'
          : !root.current?.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', close);
    };
  }, [open]);

  const offset = (index: number) => (open ? -(index + 1) * STEP : 0);
  const timing = (index: number) =>
    reduce
      ? { duration: 0.15 }
      : { ...spring.bouncy, delay: open ? index * 0.04 : (actions.length - 1 - index) * 0.03 };
  const height = 56 + actions.length * STEP;

  if (!mounted) return null;
  return createPortal(
    <div
      ref={root}
      className="fixed right-4 bottom-[calc(5.75rem+env(safe-area-inset-bottom))] z-40 size-14 lg:hidden"
    >
      <svg aria-hidden="true" className="absolute size-0">
        <filter id="ib-goo" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="blur" />
          <feColorMatrix in="blur" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" />
        </filter>
      </svg>

      {/* The ink: plain blobs under the goo filter. */}
      {!reduce ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-0 bottom-0 w-14 [filter:url(#ib-goo)]"
          style={{ height }}
        >
          <span className="absolute right-0 bottom-0 size-14 rounded-full bg-pen" />
          {actions.map((action, index) => (
            <motion.span
              key={action.href}
              className="absolute right-1 bottom-1 size-12 rounded-full bg-pen"
              animate={{ y: offset(index), scale: open ? 1 : 0.6 }}
              transition={timing(index)}
            />
          ))}
        </div>
      ) : null}

      {/* The buttons themselves, crisp, on top of the ink. */}
      <ul id="ib-fab-actions" className="absolute right-0 bottom-0 w-14" style={{ height }}>
        {actions.map((action, index) => {
          const Icon = icons[action.icon];
          return (
            <motion.li
              key={action.href}
              className="absolute right-1 bottom-1"
              initial={false}
              animate={{ y: offset(index), opacity: open ? 1 : 0 }}
              transition={timing(index)}
              style={{ pointerEvents: open ? 'auto' : 'none' }}
            >
              <Link
                href={action.href}
                tabIndex={open ? 0 : -1}
                aria-hidden={!open}
                onClick={() => setOpen(false)}
                className="group grid size-12 place-items-center rounded-full border-2 border-edge bg-pen text-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid"
              >
                <Icon className="size-5" aria-hidden="true" />
                <AnimatePresence>
                  {open ? (
                    <motion.span
                      className="absolute right-full mr-3 rounded-[6px] border-2 border-edge bg-card px-2.5 py-1 text-sm font-bold whitespace-nowrap text-foreground shadow-[2px_2px_0_var(--edge)]"
                      initial={reduce ? { opacity: 0 } : { opacity: 0, x: 8, filter: 'blur(4px)' }}
                      animate={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                      exit={{ opacity: 0, transition: { duration: 0.1 } }}
                      transition={{ ...spring.snappy, delay: reduce ? 0 : 0.08 + index * 0.04 }}
                    >
                      {action.label}
                    </motion.span>
                  ) : null}
                </AnimatePresence>
              </Link>
            </motion.li>
          );
        })}
      </ul>

      <button
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-controls="ib-fab-actions"
        onClick={() => {
          haptics.impact('light');
          setOpen((value) => !value);
        }}
        className="absolute inset-0 grid cursor-pointer place-items-center rounded-full border-2 border-edge bg-pen text-white shadow-[0_4px_0_var(--edge)] transition-[translate,box-shadow] duration-100 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid active:translate-y-1 active:shadow-none"
      >
        <motion.span
          animate={{ rotate: open ? 135 : 0 }}
          transition={reduce ? { duration: 0 } : spring.snappy}
          className="grid place-items-center"
        >
          <Plus className="size-6" strokeWidth={2.5} aria-hidden="true" />
        </motion.span>
      </button>
    </div>,
    document.body,
  );
}
