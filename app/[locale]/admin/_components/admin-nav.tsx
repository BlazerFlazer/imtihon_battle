'use client';

import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/utils';

type NavKey = 'dashboard' | 'catalog' | 'questions' | 'import' | 'users' | 'payments' | 'reports';

const items: { href: string; label: NavKey; exact?: boolean }[] = [
  { href: '/admin', label: 'dashboard', exact: true },
  { href: '/admin/catalog', label: 'catalog' },
  { href: '/admin/questions', label: 'questions' },
  { href: '/admin/import', label: 'import' },
  { href: '/admin/users', label: 'users' },
  { href: '/admin/payments', label: 'payments' },
  { href: '/admin/reports', label: 'reports' },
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
                  // The same rows as the app sidebar: the open section is inverted.
                  'flex min-h-11 items-center gap-3 rounded-xs px-3 text-sm font-semibold whitespace-nowrap transition-colors duration-100',
                  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
                  active
                    ? 'bg-foreground text-background'
                    : 'text-ink-soft hover:bg-surface-2 hover:text-foreground',
                )}
              >
                {t(`nav.${item.label}`)}
                {badge > 0 ? (
                  <span className="ml-auto rounded-xs bg-error-strong px-1.5 data text-xs leading-5 font-semibold text-white">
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
