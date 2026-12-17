import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';
import { ClientMessages } from '@/components/client-messages';
import { SiteHeader } from '@/components/site-header';
import { requireAdminPage } from '@/lib/admin/guard';
import { db } from '@/lib/db';
import { AdminNav } from './_components/admin-nav';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('admin');
  return {
    title: { default: t('title'), template: `%s · ${t('title')}` },
    robots: { index: false, follow: false },
  };
}

export default async function AdminLayout({ children }: { children: ReactNode }) {
  await requireAdminPage();
  const t = await getTranslations('admin');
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
            {t('panel')}
          </p>
          <div className="lg:sticky lg:top-20">
            <ClientMessages namespaces={['admin']}>
              <AdminNav counts={{ payments, reports }} />
            </ClientMessages>
          </div>
        </aside>
        <main className="min-w-0 flex-1">
          <ClientMessages namespaces={['admin']}>{children}</ClientMessages>
        </main>
      </div>
    </div>
  );
}
