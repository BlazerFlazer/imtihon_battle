import 'server-only';
import { getLocale, getTranslations } from 'next-intl/server';
import { topicOptions } from './questions';
import { validationTranslator } from './guard';
import { questionInputSchema, zodMessage, type QuestionData } from './schemas';
import { MAX_IMPORT_ROWS, type ImportRow } from './import-format';

export interface ImportCheck {
  line: number;
  ok: boolean;
  error?: string;
  preview?: { text: string; topic: string; correct: string; externalId: string | null };
  data?: QuestionData;
}

const LETTERS = ['A', 'B', 'C', 'D'];
const yes = (value: string | undefined) => /^(1|yes|ha|true|да|pro)$/i.test((value ?? '').trim());

/** Validates every row; nothing is written. Line numbers count the header as line 1. */
export async function checkImportRows(rows: ImportRow[]): Promise<ImportCheck[]> {
  const t = await getTranslations('admin');
  const translate = await validationTranslator();
  if (rows.length > MAX_IMPORT_ROWS) {
    return [{ line: 0, ok: false, error: t('errors.tooManyRows', { max: MAX_IMPORT_ROWS }) }];
  }
  const topics = await topicOptions(await getLocale());
  const byPath = new Map(topics.map((topic) => [topic.path, topic]));
  const byId = new Map(topics.map((topic) => [topic.id, topic]));
  const seen = new Set<string>();

  return rows.map((row, index) => {
    const line = index + 2;
    const topicKey = (row.topic ?? '').trim().toLowerCase();
    const topic = byPath.get(topicKey) ?? byId.get((row.topic ?? '').trim());
    if (!topic)
      return {
        line,
        ok: false,
        error: t('errors.rowTopicMissing', { topic: row.topic ?? '' }),
      };
    const correct = LETTERS.indexOf((row.correct ?? '').trim().toUpperCase());
    if (correct < 0) return { line, ok: false, error: t('errors.rowCorrect') };
    const externalId = (row.external_id ?? '').trim() || null;
    if (externalId) {
      if (seen.has(externalId))
        return { line, ok: false, error: t('errors.rowDuplicate', { id: externalId }) };
      seen.add(externalId);
    }
    const parsed = questionInputSchema.safeParse({
      topicId: topic.id,
      externalId,
      text: { uz: row.text_uz ?? '', ru: row.text_ru, en: row.text_en },
      imageUrl: row.image_url ?? '',
      options: (['a', 'b', 'c', 'd'] as const).map((letter) => ({
        uz: row[`${letter}_uz`] ?? '',
        ru: row[`${letter}_ru`],
        en: row[`${letter}_en`],
      })),
      correctIndex: correct,
      shortExplanation: {
        uz: row.explanation_uz ?? '',
        ru: row.explanation_ru,
        en: row.explanation_en,
      },
      fullSolution: { uz: row.solution_uz, ru: row.solution_ru },
      difficulty: ((row.difficulty ?? '').trim().toUpperCase() || 'MEDIUM') as 'MEDIUM',
      isPremium: yes(row.premium),
      isPublished: true,
    });
    if (!parsed.success) return { line, ok: false, error: zodMessage(parsed.error, translate) };
    return {
      line,
      ok: true,
      data: parsed.data,
      preview: {
        text: parsed.data.text.uz ?? parsed.data.text.en ?? parsed.data.text.ru ?? '',
        topic: topic.label,
        correct: LETTERS[correct] ?? '?',
        externalId,
      },
    };
  });
}
