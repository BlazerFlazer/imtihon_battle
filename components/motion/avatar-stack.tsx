'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useState } from 'react';
import { Avatar } from '@/components/ui/avatar';
import { blur, spring } from '@/lib/motion';
import { cn } from '@/lib/utils';

interface Person {
  id: string;
  name: string;
  photoUrl?: string | null;
}

const OVERLAP = 22;
const SPREAD = 40;

/**
 * Players as a stack of overlapping avatars with "+N". Hovering (or tapping) fans them out into a
 * row one after another; the avatar under the pointer rises with its name, its neighbours rise a
 * little less. A newcomer flies into the stack from the right.
 */
export function AvatarStack({
  people,
  max = 6,
  label,
  className,
}: {
  people: Person[];
  max?: number;
  label?: string;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState<number | null>(null);
  const shown = people.slice(0, max);
  const extra = people.length - shown.length;
  const step = open ? SPREAD : OVERLAP;
  const count = shown.length + (extra > 0 ? 1 : 0);

  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        'relative h-11 rounded-full outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring focus-visible:outline-solid',
        className,
      )}
      style={{ width: (count - 1) * step + 44 }}
      onPointerEnter={() => setOpen(true)}
      onPointerLeave={() => {
        setOpen(false);
        setHovered(null);
      }}
      onClick={() => setOpen((value) => !value)}
      tabIndex={0}
      onFocus={() => setOpen(true)}
      onBlur={() => {
        setOpen(false);
        setHovered(null);
      }}
    >
      <span className="sr-only">{people.map((person) => person.name).join(', ')}</span>
      <AnimatePresence initial={false}>
        {shown.map((person, index) => {
          const distance = hovered === null ? null : Math.abs(hovered - index);
          const lift = distance === 0 ? -8 : distance === 1 ? -3 : 0;
          return (
            <motion.div
              key={person.id}
              className="absolute top-0 left-0 rounded-full ring-2 ring-background"
              style={{ zIndex: hovered === index ? 50 : shown.length - index }}
              initial={
                reduce ? { opacity: 0 } : { opacity: 0, x: index * step + 48, filter: blur.soft }
              }
              animate={{
                opacity: 1,
                x: index * step,
                y: reduce ? 0 : lift,
                scale: !reduce && distance === 0 ? 1.12 : 1,
                filter: blur.none,
              }}
              exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.15 } }}
              transition={
                reduce ? { duration: 0.2 } : { ...spring.snappy, delay: open ? index * 0.03 : 0 }
              }
              onPointerEnter={() => setHovered(index)}
            >
              <Avatar name={person.name} src={person.photoUrl ?? null} size="md" />
              <AnimatePresence>
                {hovered === index ? (
                  <motion.span
                    className="pointer-events-none absolute -top-8 left-1/2 rounded-xs bg-foreground px-2 py-0.5 text-xs font-bold whitespace-nowrap text-background"
                    initial={{ opacity: 0, y: 4, x: '-50%', scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, x: '-50%', scale: 1 }}
                    exit={{ opacity: 0, y: 2, x: '-50%', transition: { duration: 0.1 } }}
                    transition={spring.snappy}
                  >
                    {person.name}
                  </motion.span>
                ) : null}
              </AnimatePresence>
            </motion.div>
          );
        })}
        {extra > 0 ? (
          <motion.span
            key="extra"
            className="absolute top-0 left-0 grid size-11 place-items-center rounded-full border-2 border-forest bg-lime data text-xs font-bold text-forest ring-2 ring-background"
            animate={{ x: shown.length * step }}
            transition={spring.snappy}
          >
            +{extra}
          </motion.span>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
