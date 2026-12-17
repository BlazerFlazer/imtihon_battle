'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { getTranslations } from 'next-intl/server';
import {
  adminAction,
  AdminError,
  validationTranslator,
  type ActionResult,
} from '@/lib/admin/guard';
import { catalogNodeSchema, zodMessage, type CatalogNodeInput } from '@/lib/admin/schemas';
import { db, Prisma } from '@/lib/db';
import { CATALOG_CACHE_TAG } from '@/lib/practice/catalog';

function refresh() {
  revalidateTag(CATALOG_CACHE_TAG);
  revalidatePath('/admin/catalog');
}

async function friendly(error: unknown): Promise<never> {
  if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
    const t = await getTranslations('admin.errors');
    throw new AdminError(t('slugTaken'));
  }
  throw error;
}

export async function saveCatalogNode(input: CatalogNodeInput): Promise<ActionResult> {
  return adminAction(async () => {
    const parsed = catalogNodeSchema.safeParse(input);
    if (!parsed.success) {
      throw new AdminError(zodMessage(parsed.error, await validationTranslator()));
    }
    const node = parsed.data;
    try {
      if (node.kind === 'exam') {
        const data = {
          slug: node.slug,
          title: node.title,
          order: node.order,
          isPublished: node.isPublished,
        };
        if (node.id) await db.exam.update({ where: { id: node.id }, data });
        else await db.exam.create({ data });
      } else if (node.kind === 'subject') {
        const data = {
          slug: node.slug,
          title: node.title,
          icon: node.icon,
          order: node.order,
          isPublished: node.isPublished,
        };
        if (node.id) await db.subject.update({ where: { id: node.id }, data });
        else await db.subject.create({ data: { ...data, examId: node.parentId } });
      } else {
        const data = {
          slug: node.slug,
          title: node.title,
          order: node.order,
          isPublished: node.isPublished,
          isPremium: node.isPremium,
        };
        if (node.id) await db.topic.update({ where: { id: node.id }, data });
        else await db.topic.create({ data: { ...data, subjectId: node.parentId } });
      }
    } catch (error) {
      await friendly(error);
    }
    refresh();
    return (await getTranslations('admin'))('saved');
  });
}

/** Deleting cascades to everything below (questions, stats): the UI asks first. */
export async function deleteCatalogNode(
  kind: 'exam' | 'subject' | 'topic',
  id: string,
): Promise<ActionResult> {
  return adminAction(async () => {
    if (kind === 'exam') await db.exam.delete({ where: { id } });
    else if (kind === 'subject') await db.subject.delete({ where: { id } });
    else await db.topic.delete({ where: { id } });
    refresh();
    return (await getTranslations('admin'))('deleted');
  });
}
