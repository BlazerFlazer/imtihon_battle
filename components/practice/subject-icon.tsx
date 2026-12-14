import { Atom, BookA, BookOpen, Sigma, SpellCheck, type LucideIcon } from 'lucide-react';

// Explicit map keeps the bundle small (no dynamic import of every lucide icon).
const icons: Record<string, LucideIcon> = {
  sigma: Sigma,
  atom: Atom,
  'spell-check': SpellCheck,
  'book-a': BookA,
  'book-open': BookOpen,
};

export function SubjectIcon({ name, className }: { name: string; className?: string }) {
  const Icon = icons[name] ?? BookOpen;
  return <Icon className={className} aria-hidden="true" />;
}
