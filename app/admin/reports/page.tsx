import type { Metadata, Route } from 'next';
import Link from 'next/link';
import { MathText } from '@/components/math-text';
import { Badge } from '@/components/ui/badge';
import { db } from '@/lib/db';
import { formatDateTimeUz } from '@/lib/shared/format';
import { localize, type LocalizedText } from '@/lib/shared/localized';
import { ReportButtons } from './_components/report-buttons';

export const metadata: Metadata = { title: 'Shikoyatlar' };
export const dynamic = 'force-dynamic';

const reasonLabels: Record<string, string> = {
  WRONG_ANSWER: 'Javob notoʻgʻri',
  TYPO: 'Xato yozilgan',
  UNCLEAR: 'Tushunarsiz',
  OTHER: 'Boshqa',
};

export default async function AdminReportsPage() {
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
      <h1 className="text-2xl sm:text-[1.75rem]">Savollar boʻyicha shikoyatlar</h1>
      <p className="mt-1 text-muted-foreground">{reports.length} ta ochiq</p>
      {reports.length === 0 ? (
        <p className="mt-6 rounded-card border-2 border-dashed border-border-strong/40 p-6 text-center font-hand text-xl leading-snug text-primary-ink">
          Ochiq shikoyatlar yoʻq.
        </p>
      ) : (
        <ul className="mt-6 flex flex-col gap-3">
          {reports.map((report) => (
            <li
              key={report.id}
              className="flex flex-col gap-3 rounded-card border-2 border-border-strong bg-card p-4"
            >
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <Badge variant="error">{reasonLabels[report.reason] ?? report.reason}</Badge>
                <span className="text-muted-foreground">
                  {report.user.firstName}
                  {report.user.username ? ` (@${report.user.username})` : ''} ·{' '}
                  {formatDateTimeUz(report.createdAt)}
                </span>
              </div>
              <Link
                href={`/admin/questions/${report.question.id}` as Route}
                className="font-semibold hover:underline"
              >
                <MathText text={localize(report.question.text as LocalizedText, 'uz')} />
              </Link>
              {report.message ? (
                <p className="rounded-field bg-muted p-3 text-sm">«{report.message}»</p>
              ) : null}
              <ReportButtons id={report.id} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
