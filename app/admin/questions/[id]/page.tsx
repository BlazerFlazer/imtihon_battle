import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { topicOptions } from '@/lib/admin/questions';
import { db } from '@/lib/db';
import { QuestionForm, type QuestionFormValue } from '../_components/question-form';

export const metadata: Metadata = { title: 'Savol' };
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
  const topics = await topicOptions();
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
      <h1 className="text-2xl font-extrabold sm:text-3xl">
        {initial ? 'Savolni tahrirlash' : 'Yangi savol'}
      </h1>
      {reports.length > 0 ? (
        <section className="mt-4 rounded-card border border-error/40 bg-error-soft p-4">
          <h2 className="font-extrabold text-error-ink">Ochiq shikoyatlar</h2>
          <ul className="mt-2 list-inside list-disc text-sm">
            {reports.map((report) => (
              <li key={report.id}>
                <b>{report.reason}</b>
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
