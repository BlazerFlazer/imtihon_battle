import 'server-only';
import { revalidateTag } from 'next/cache';
import { db, Prisma } from '@/lib/db';
import { CATALOG_CACHE_TAG } from '@/lib/practice/catalog';
import { AdminError } from './guard';
import type { QuestionData } from './schemas';

function toDb(data: QuestionData) {
  return {
    topicId: data.topicId,
    externalId: data.externalId,
    text: data.text,
    imageUrl: data.imageUrl,
    options: data.options,
    correctIndex: data.correctIndex,
    shortExplanation: data.shortExplanation,
    fullSolution: data.fullSolution ?? Prisma.DbNull,
    difficulty: data.difficulty,
    isPremium: data.isPremium,
    isPublished: data.isPublished,
  };
}

export async function writeQuestion(id: string | null, data: QuestionData): Promise<string> {
  const topic = await db.topic.findUnique({ where: { id: data.topicId }, select: { id: true } });
  if (!topic) throw new AdminError('Mavzu topilmadi.');
  try {
    const saved = id
      ? await db.question.update({ where: { id }, data: toDb(data), select: { id: true } })
      : await db.question.create({ data: toDb(data), select: { id: true } });
    revalidateTag(CATALOG_CACHE_TAG);
    return saved.id;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      throw new AdminError('Bunday externalId allaqachon bor.');
    }
    throw error;
  }
}

/** Imported rows are matched by externalId, so importing the same file twice updates in place. */
export async function upsertImported(
  rows: QuestionData[],
): Promise<{ created: number; updated: number }> {
  let created = 0;
  let updated = 0;
  await db.$transaction(
    async (tx) => {
      for (const row of rows) {
        const existing = row.externalId
          ? await tx.question.findUnique({
              where: { externalId: row.externalId },
              select: { id: true },
            })
          : null;
        if (existing) {
          await tx.question.update({ where: { id: existing.id }, data: toDb(row) });
          updated += 1;
        } else {
          await tx.question.create({ data: toDb(row) });
          created += 1;
        }
      }
    },
    { timeout: 60_000 },
  );
  revalidateTag(CATALOG_CACHE_TAG);
  return { created, updated };
}

/** Topic choices for selects: "DTM · Matematika · Algebra". */
export async function topicOptions(): Promise<{ id: string; label: string; path: string }[]> {
  const topics = await db.topic.findMany({
    orderBy: [
      { subject: { exam: { order: 'asc' } } },
      { subject: { order: 'asc' } },
      { order: 'asc' },
    ],
    select: {
      id: true,
      slug: true,
      title: true,
      subject: {
        select: { slug: true, title: true, exam: { select: { slug: true, title: true } } },
      },
    },
  });
  const uz = (value: unknown) => ((value as Record<string, string> | null)?.uz ?? '').trim();
  return topics.map((topic) => ({
    id: topic.id,
    label: `${uz(topic.subject.exam.title)} · ${uz(topic.subject.title)} · ${uz(topic.title)}`,
    path: `${topic.subject.exam.slug}/${topic.subject.slug}/${topic.slug}`,
  }));
}
