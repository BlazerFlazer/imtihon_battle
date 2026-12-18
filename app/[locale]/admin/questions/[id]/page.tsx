import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { topicOptions } from '@/lib/admin/questions';
import { db } from '@/lib/db';
import type { ReportReason } from '@/lib/shared/practice';
import { QuestionForm, type QuestionFormValue } from '../_components/question-form';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('admin.questions');
  return { title: t('itemTitle') };
}
export const dynamic = 'force-dynamic';

export default async function AdminQuestionPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ topic?: string }>;
}) {
  const { id } = await params;
  const { topic } = await searchParams;
  const topics = await topicOptions(await getLocale());
  const t = await getTranslations('admin');
  let initial: QuestionFormValue | null = null;
  let reports: { id: string; reason: string; message: string | null }[] = [];
  if (id !== 'new') {
    const question = await db.question.findUnique({
      where: { id },
      include: {
        reports: { where: { status: 'OPEN' }, select: { id: true, reason: true, message: true } },
      },
    });
    if (!question) notFound();
    reports = question.reports;
    initial = {
      topicId: question.topicId,
      externalId: question.externalId ?? '',
      text: question.text,
      imageUrl: question.imageUrl ?? '',
      options: question.options as unknown[],
      correctIndex: question.correctIndex,
      shortExplanation: question.shortExplanation,
      fullSolution: question.fullSolution,
      difficulty: question.difficulty,
      isPremium: question.isPremium,
      isPublished: question.isPublished,
    };
  }
  return (
    <>
      <h1 className="title text-[2.5rem] text-balance sm:text-4xl">
        {initial ? t('questions.editHeading') : t('questions.new')}
      </h1>
      {reports.length > 0 ? (
        <section className="mt-4 rounded-sm border-2 border-error-ink p-4">
          <h2 className="text-base text-error-ink">{t('questions.openReports')}</h2>
          <ul className="mt-2 list-inside list-disc text-sm">
            {reports.map((report) => (
              <li key={report.id}>
                <b>{t(`reports.reasons.${report.reason as ReportReason}`)}</b>
                {report.message ? `: ${report.message}` : ''}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <QuestionForm
        id={initial ? id : null}
        initial={initial}
        defaultTopicId={topic ?? topics[0]?.id ?? ''}
        topics={topics}
      />
    </>
  );
}
