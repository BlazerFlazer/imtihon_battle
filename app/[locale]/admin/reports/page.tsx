import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { MathText } from '@/components/math-text';
import { Badge } from '@/components/ui/badge';
import { db } from '@/lib/db';
import type { Locale } from '@/lib/shared/constants';
import { formatDateTime } from '@/lib/shared/format';
import { localize, type LocalizedText } from '@/lib/shared/localized';
import { REPORT_REASONS, type ReportReason } from '@/lib/shared/practice';
import { CollapseList } from '@/components/motion/collapse-list';
import { ReportButtons } from './_components/report-buttons';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('admin.reports');
  return { title: t('metaTitle') };
}
export const dynamic = 'force-dynamic';

const isReason = (value: string): value is ReportReason =>
  (REPORT_REASONS as readonly string[]).includes(value);

export default async function AdminReportsPage() {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations('admin.reports');
  const reports = await db.questionReport.findMany({
    where: { status: 'OPEN' },
    orderBy: { createdAt: 'asc' },
    take: 100,
    include: {
      question: { select: { id: true, text: true } },
      user: { select: { firstName: true, username: true } },
    },
  });
  return (
    <>
      <h1 className="text-2xl sm:text-[1.75rem]">{t('heading')}</h1>
      <p className="mt-1 text-muted-foreground">{t('open', { count: reports.length })}</p>
      {reports.length === 0 ? (
        <p className="mt-6 rounded-card border-2 border-dashed border-border-strong/40 p-6 text-center font-hand text-xl leading-snug text-primary-ink">
          {t('none')}
        </p>
      ) : (
        <CollapseList
          className="mt-6 flex flex-col gap-3"
          items={reports.map((report) => ({
            key: report.id,
            node: (
              <div className="flex flex-col gap-3 rounded-card border-2 border-border-strong bg-card p-4">
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <Badge variant="error">
                    {isReason(report.reason) ? t(`reasons.${report.reason}`) : report.reason}
                  </Badge>
                  <span className="text-muted-foreground">
                    {report.user.firstName}
                    {report.user.username ? ` (@${report.user.username})` : ''} ·{' '}
                    {formatDateTime(report.createdAt, locale)}
                  </span>
                </div>
                <Link
                  href={`/admin/questions/${report.question.id}`}
                  className="font-semibold hover:underline"
                >
                  <MathText text={localize(report.question.text as LocalizedText, locale)} />
                </Link>
                {report.message ? (
                  <p className="rounded-field bg-muted p-3 text-sm">«{report.message}»</p>
                ) : null}
                <ReportButtons id={report.id} />
              </div>
            ),
          }))}
        />
      )}
    </>
  );
}
