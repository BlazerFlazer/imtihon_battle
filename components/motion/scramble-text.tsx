'use client';

import { cn } from '@/lib/utils';
import { useTextScramble } from './use-text-scramble';

/**
 * A room code or a verdict that decodes itself in front of you. Characters that have not settled
 * yet are written in the pen colour. Screen readers get the final text only.
 */
export function ScrambleText({
  text,
  durationMs,
  delayMs,
  className,
  pendingClassName = 'text-primary-ink',
}: {
  text: string;
  durationMs?: number;
  delayMs?: number;
  className?: string;
  pendingClassName?: string;
}) {
  const frame = useTextScramble(text, { durationMs, delayMs });
  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {frame.map((item, index) => (
          <span key={index} className={cn(!item.settled && pendingClassName)}>
            {item.char}
          </span>
        ))}
      </span>
    </span>
  );
}
