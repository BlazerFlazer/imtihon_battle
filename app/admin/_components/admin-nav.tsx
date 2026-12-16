'use client';

import {
  BarChart3,
  FileQuestion,
  FileSpreadsheet,
  Flag,
  FolderTree,
  Receipt,
  Users,
  type LucideIcon,
} from 'lucide-react';
import type { Route } from 'next';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const items: { href: string; label: string; icon: LucideIcon; exact?: boolean }[] = [
  { href: '/admin', label: 'Dashboard', icon: BarChart3, exact: true },
  { href: '/admin/catalog', label: 'Katalog', icon: FolderTree },
  { href: '/admin/questions', label: 'Savollar', icon: FileQuestion },
  { href: '/admin/import', label: 'Import', icon: FileSpreadsheet },
  { href: '/admin/users', label: 'Foydalanuvchilar', icon: Users },
  { href: '/admin/payments', label: 'Toʻlovlar', icon: Receipt },
  { href: '/admin/reports', label: 'Shikoyatlar', icon: Flag },
];

export function AdminNav({ counts }: { counts: { payments: number; reports: number } }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin menyusi" className="-mx-4 overflow-x-auto px-4 lg:mx-0 lg:px-0">
      <ul className="flex gap-1 lg:flex-col">
        {items.map((item) => {
          const active = item.exact ? pathname === item.href : pathname.startsWith(item.href);
          const Icon = item.icon;
          const badge =
            item.href === '/admin/payments'
              ? counts.payments
              : item.href === '/admin/reports'
                ? counts.reports
                : 0;
          return (
            <li key={item.href} className="shrink-0">
              <Link
                href={item.href as Route}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex min-h-11 items-center gap-3 rounded-field px-3 text-sm font-bold whitespace-nowrap transition-colors',
                  'focus-visible:outline-3 focus-visible:outline-ring focus-visible:outline-solid',
                  active
                    ? 'bg-primary-soft text-primary-ink'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                <Icon className="size-5 shrink-0" aria-hidden="true" />
                {item.label}
                {badge > 0 ? (
                  <span className="ml-auto rounded-full bg-error px-2 text-xs leading-5 text-error-foreground tabular-nums">
                    {badge}
                  </span>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
