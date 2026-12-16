'use server';

import { revalidatePath, revalidateTag } from 'next/cache';
import { adminAction, AdminError, type ActionResult } from '@/lib/admin/guard';
import { writeQuestion } from '@/lib/admin/questions';
import { questionInputSchema, zodMessage, type QuestionInput } from '@/lib/admin/schemas';
import { db } from '@/lib/db';
import { CATALOG_CACHE_TAG } from '@/lib/practice/catalog';

export async function saveQuestion(
  id: string | null,
  input: QuestionInput,
): Promise<ActionResult & { id?: string }> {
  let savedId: string | undefined;
  const result = await adminAction(async () => {
    const parsed = questionInputSchema.safeParse(input);
    if (!parsed.success) throw new AdminError(zodMessage(parsed.error));
    savedId = await writeQuestion(id, parsed.data);
    revalidatePath('/admin/questions');
    return 'Savol saqlandi';
  });
  return result.ok ? { ...result, id: savedId } : result;
}

export async function deleteQuestion(id: string): Promise<ActionResult> {
  return adminAction(async () => {
    await db.question.delete({ where: { id } });
    revalidateTag(CATALOG_CACHE_TAG);
    revalidatePath('/admin/questions');
    return 'Savol oʻchirildi';
  });
}
