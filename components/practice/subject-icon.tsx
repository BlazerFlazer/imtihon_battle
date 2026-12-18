import type { ComponentType } from 'react';
import { Atom, Book, BookOpen, Sigma, TextAa, type IconProps } from '@/components/icons';

// Explicit map keeps the bundle small (no dynamic import of the whole icon set).
const icons: Record<string, ComponentType<IconProps>> = {
  sigma: Sigma,
  atom: Atom,
  'spell-check': TextAa,
  'book-a': Book,
  'book-open': BookOpen,
};

export function SubjectIcon({ name, className }: { name: string; className?: string }) {
  const Icon = icons[name] ?? BookOpen;
  return <Icon className={className} />;
}
