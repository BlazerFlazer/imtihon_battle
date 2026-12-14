import { WEAK_TOPIC_ACCURACY_THRESHOLD } from '@/lib/shared/constants';

export function accuracyTone(correct: number, total: number): 'success' | 'warning' | 'error' {
  const ratio = total > 0 ? correct / total : 0;
  if (ratio >= WEAK_TOPIC_ACCURACY_THRESHOLD) return 'success';
  if (ratio >= 0.4) return 'warning';
  return 'error';
}

export function percent(correct: number, total: number): number {
  return total > 0 ? Math.round((correct / total) * 100) : 0;
}
