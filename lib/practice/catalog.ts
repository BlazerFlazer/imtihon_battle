import 'server-only';
import { unstable_cache } from 'next/cache';
import { db } from '@/lib/db';
import type { LocalizedText } from '@/lib/shared/localized';

export const CATALOG_CACHE_TAG = 'catalog';

export interface CatalogTopic {
  id: string;
  slug: string;
  title: LocalizedText;
  description: LocalizedText | null;
  isPremium: boolean;
  questionCount: number;
}

export interface CatalogSubject {
  id: string;
  slug: string;
  title: LocalizedText;
  icon: string;
  topics: CatalogTopic[];
}

export interface CatalogExam {
  id: string;
  slug: string;
  title: LocalizedText;
  description: LocalizedText | null;
  subjects: CatalogSubject[];
}

/**
 * Published catalog, shared by every user. Cached for 5 minutes and invalidated by the
 * `catalog` tag when the admin panel edits exams, subjects, topics or questions.
 */
export const getCatalog = unstable_cache(
  async (): Promise<CatalogExam[]> => {
    const exams = await db.exam.findMany({
      where: { isPublished: true },
      orderBy: { order: 'asc' },
      include: {
        subjects: {
          where: { isPublished: true },
          orderBy: { order: 'asc' },
          include: {
            topics: {
              where: { isPublished: true },
              orderBy: { order: 'asc' },
              include: { _count: { select: { questions: { where: { isPublished: true } } } } },
            },
          },
        },
      },
    });
    return exams.map((exam) => ({
      id: exam.id,
      slug: exam.slug,
      title: exam.title as LocalizedText,
      description: exam.description as LocalizedText | null,
      subjects: exam.subjects.map((subject) => ({
        id: subject.id,
        slug: subject.slug,
        title: subject.title as LocalizedText,
        icon: subject.icon,
        topics: subject.topics
          .filter((topic) => topic._count.questions > 0)
          .map((topic) => ({
            id: topic.id,
            slug: topic.slug,
            title: topic.title as LocalizedText,
            description: topic.description as LocalizedText | null,
            isPremium: topic.isPremium,
            questionCount: topic._count.questions,
          })),
      })),
    }));
  },
  ['catalog-v1'],
  { tags: [CATALOG_CACHE_TAG], revalidate: 300 },
);

export function findSubject(catalog: CatalogExam[], examSlug: string, subjectSlug: string) {
  const exam = catalog.find((item) => item.slug === examSlug);
  const subject = exam?.subjects.find((item) => item.slug === subjectSlug);
  return exam && subject ? { exam, subject } : null;
}

export interface TopicProgress {
  correct: number;
  total: number;
}

export async function getTopicProgress(userId: string): Promise<Map<string, TopicProgress>> {
  const stats = await db.topicStat.findMany({
    where: { userId },
    select: { topicId: true, correct: true, total: true },
  });
  return new Map(stats.map((stat) => [stat.topicId, { correct: stat.correct, total: stat.total }]));
}
