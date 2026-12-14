import { createHash } from 'node:crypto';
import { ANSWER_OPTION_COUNT } from '@/lib/shared/constants';

/**
 * Option order for one question inside one attempt: deterministic (same attempt → same order on
 * reload), different between attempts, and impossible to predict without the server.
 * `order[displayIndex] = originalIndex`.
 */
export function optionOrder(attemptId: string, questionId: string): number[] {
  const seed = createHash('sha256').update(`${attemptId}:${questionId}`).digest();
  const order = Array.from({ length: ANSWER_OPTION_COUNT }, (_, i) => i);
  for (let i = order.length - 1; i > 0; i -= 1) {
    const j = (seed[i] ?? 0) % (i + 1);
    [order[i], order[j]] = [order[j] as number, order[i] as number];
  }
  return order;
}

export function toOriginalIndex(order: number[], displayIndex: number): number {
  const original = order[displayIndex];
  if (original === undefined) throw new RangeError(`Option ${displayIndex} does not exist`);
  return original;
}

export function toDisplayIndex(order: number[], originalIndex: number): number {
  const display = order.indexOf(originalIndex);
  if (display === -1) throw new RangeError(`Option ${originalIndex} does not exist`);
  return display;
}
