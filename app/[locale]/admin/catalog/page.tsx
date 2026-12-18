import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { db } from '@/lib/db';
import { CatalogEditor, type CatalogExamRow } from './_components/catalog-editor';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('admin.catalog');
  return { title: t('metaTitle') };
}
export const dynamic = 'force-dynamic';

export default async function AdminCatalogPage() {
  const exams = await db.exam.findMany({
    orderBy: { order: 'asc' },
    include: {
      subjects: {
        orderBy: { order: 'asc' },
        include: {
          topics: {
            orderBy: { order: 'asc' },
            include: { _count: { select: { questions: true } } },
          },
        },
      },
    },
  });
  const t = await getTranslations('admin.catalog');
  const rows: CatalogExamRow[] = exams.map((exam) => ({
    id: exam.id,
    slug: exam.slug,
    title: exam.title,
    order: exam.order,
    isPublished: exam.isPublished,
    subjects: exam.subjects.map((subject) => ({
      id: subject.id,
      slug: subject.slug,
      title: subject.title,
      icon: subject.icon,
      order: subject.order,
      isPublished: subject.isPublished,
      topics: subject.topics.map((topic) => ({
        id: topic.id,
        slug: topic.slug,
        title: topic.title,
        order: topic.order,
        isPublished: topic.isPublished,
        isPremium: topic.isPremium,
        questionCount: topic._count.questions,
      })),
    })),
  }));
  return (
    <>
      <h1 className="title text-[2.5rem] text-balance sm:text-4xl">{t('metaTitle')}</h1>
      <p className="mt-1 text-ink-soft">{t('subtitle')}</p>
      <CatalogEditor exams={rows} />
    </>
  );
}
