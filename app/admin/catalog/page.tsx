import type { Metadata } from 'next';
import { db } from '@/lib/db';
import { CatalogEditor, type CatalogExamRow } from './_components/catalog-editor';

export const metadata: Metadata = { title: 'Katalog' };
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
      <h1 className="text-2xl font-extrabold sm:text-3xl">Katalog</h1>
      <p className="mt-1 text-muted-foreground">Imtihonlar, fanlar va mavzular</p>
      <CatalogEditor exams={rows} />
    </>
  );
}
