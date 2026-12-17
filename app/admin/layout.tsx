import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { SiteHeader } from '@/components/site-header';
import { requireAdminPage } from '@/lib/admin/guard';
import { db } from '@/lib/db';
import { AdminNav } from './_components/admin-nav';

export const metadata: Metadata = {
  title: { default: 'Admin', template: '%s · Admin' },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: ReactNode }) {
  await requireAdminPage();
  const [payments, reports] = await Promise.all([
    db.paymentRequest.count({ where: { status: 'PENDING', submittedAt: { not: null } } }),
    db.questionReport.count({ where: { status: 'OPEN' } }),
  ]);
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 lg:flex-row lg:py-8">
        <aside className="lg:w-56 lg:shrink-0">
          <p className="mb-3 hidden font-hand text-xl leading-none text-primary-ink lg:block">
            Boshqaruv paneli
          </p>
          <div className="lg:sticky lg:top-20">
            <AdminNav counts={{ payments, reports }} />
          </div>
        </aside>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
