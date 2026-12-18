'use client';

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useCallback, useRef, useState, type ReactNode } from 'react';
import { ease } from '@/lib/motion';

interface Flight {
  id: number;
  text: ReactNode;
  from: { x: number; y: number };
  to: { x: number; y: number };
  onLand?: () => void;
}

function centre(element: Element) {
  const rect = element.getBoundingClientRect();
  return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
}

/**
 * Points that fly from where they were earned to the counter that adds them up: "+10" lifts off
 * the answer, arcs to the counter and lands, and only then does the counter roll. Reduced motion
 * (or a missing element) lands at once.
 *
 *   const flights = useFlights();
 *   flights.launch(answerEl, counterEl, '+10', () => setShownXp(total));
 *   return <>{…}{flights.layer}</>;
 */
export function useFlights() {
  const reduce = useReducedMotion();
  const [flights, setFlights] = useState<Flight[]>([]);
  const nextId = useRef(0);

  const launch = useCallback(
    (
      from: Element | null | undefined,
      to: Element | null | undefined,
      text: ReactNode,
      onLand?: () => void,
    ) => {
      if (reduce || !from || !to) {
        onLand?.();
        return;
      }
      const id = ++nextId.current;
      setFlights((list) => [...list, { id, text, from: centre(from), to: centre(to), onLand }]);
    },
    [reduce],
  );

  const land = useCallback((flight: Flight) => {
    flight.onLand?.();
    setFlights((list) => list.filter((item) => item.id !== flight.id));
  }, []);

  const layer = (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[150]">
      <AnimatePresence>
        {flights.map((flight) => (
          <motion.span
            key={flight.id}
            className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-edge bg-marker px-2.5 py-0.5 font-display text-sm whitespace-nowrap text-[#1c2340] shadow-[0_3px_0_var(--edge)]"
            style={{ left: flight.from.x, top: flight.from.y }}
            initial={{ x: 0, y: 0, scale: 0.6, opacity: 0 }}
            animate={{
              x: flight.to.x - flight.from.x,
              y: flight.to.y - flight.from.y,
              scale: [0.6, 1.15, 0.7],
              opacity: [0, 1, 1, 0.9],
            }}
            exit={{ opacity: 0, scale: 0.4, transition: { duration: 0.1 } }}
            // Sideways fast, upward late: the chip follows an arc instead of a straight line.
            transition={{
              x: { duration: 0.5, ease: ease.out },
              y: { duration: 0.5, ease: [0.55, 0, 0.8, 0.4] },
              scale: { duration: 0.5, times: [0, 0.3, 1], ease: ease.out },
              opacity: { duration: 0.5, times: [0, 0.15, 0.85, 1] },
            }}
            onAnimationComplete={() => land(flight)}
          >
            {flight.text}
          </motion.span>
        ))}
      </AnimatePresence>
    </div>
  );

  return { launch, layer };
}
