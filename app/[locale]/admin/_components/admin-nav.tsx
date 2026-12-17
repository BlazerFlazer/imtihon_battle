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
import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/utils';

type NavKey = 'dashboard' | 'catalog' | 'questions' | 'import' | 'users' | 'payments' | 'reports';

const items: { href: string; label: NavKey; icon: LucideIcon; exact?: boolean }[] = [
  { href: '/admin', label: 'dashboard', icon: BarChart3, exact: true },
  { href: '/admin/catalog', label: 'catalog', icon: FolderTree },
  { href: '/admin/questions', label: 'questions', icon: FileQuestion },
  { href: '/admin/import', label: 'import', icon: FileSpreadsheet },
  { href: '/admin/users', label: 'users', icon: Users },
  { href: '/admin/payments', label: 'payments', icon: Receipt },
  { href: '/admin/reports', label: 'reports', icon: Flag },
];

export function AdminNav({ counts }: { counts: { payments: number; reports: number } }) {
  const pathname = usePathname();
  const t = useTranslations('admin');
  return (
    <nav
      aria-label={t('menu')}
      className="-mx-4 scrollbar-none overflow-x-auto px-4 py-1 lg:mx-0 lg:overflow-visible lg:px-0"
    >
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
                href={item.href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  // Same index tabs as the site's sidebar: the open section is a marker tab.
                  'flex min-h-11 items-center gap-3 rounded-[4px] border-[1.5px] px-3 text-sm font-bold whitespace-nowrap transition-colors',
                  'focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
                  active
                    ? 'border-edge bg-marker text-[#1c2340] shadow-[2px_2px_0_var(--edge)]'
                    : 'border-transparent text-ink-soft hover:bg-paper-2 hover:text-foreground',
                )}
              >
                <Icon className="size-5 shrink-0" aria-hidden="true" />
                {t(`nav.${item.label}`)}
                {badge > 0 ? (
                  <span className="ml-auto rounded-[4px] border-[1.5px] border-edge bg-[#c22d33] px-1.5 text-xs leading-5 font-bold text-white tabular-nums">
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
