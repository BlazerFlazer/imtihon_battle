import 'server-only';
import { db, Prisma } from '@/lib/db';
import { localize, type LocalizedText } from '@/lib/shared/localized';
import type { Locale } from '@/lib/shared/constants';
import { splitSteps } from '@/lib/shared/solution-steps';

export interface ProSolutionExample {
  subject: string;
  question: string;
  /** Shown to everyone, as a taste of what a step looks like. */
  firstStep: string;
  /** The rest: only for PRO. For everyone else this stays empty and only `hiddenSteps` is sent. */
  moreSteps: string[];
  hiddenSteps: number;
}

/** The fewest steps an example needs, so there is something left to open. */
const MIN_STEPS = 3;

/**
 * A real step-by-step solution from the question bank for the PRO page. Without PRO only the
 * first step leaves the server; the others are counted, never sent.
 */
export async function proSolutionExample(
  locale: Locale,
  isPro: boolean,
): Promise<ProSolutionExample | null> {
  const rows = await db.question.findMany({
    where: {
      isPublished: true,
      isPremium: false,
      fullSolution: { not: Prisma.DbNull },
      topic: { isPublished: true },
    },
    select: {
      text: true,
      fullSolution: true,
      topic: { select: { subject: { select: { title: true } } } },
    },
    orderBy: { id: 'asc' },
    take: 60,
  });
  for (const row of rows) {
    const steps = splitSteps(localize(row.fullSolution as LocalizedText, locale));
    if (!steps || steps.length < MIN_STEPS) continue;
    const [firstStep = '', ...rest] = steps;
    return {
      subject: localize(row.topic.subject.title as LocalizedText, locale),
      question: localize(row.text as LocalizedText, locale),
      firstStep,
      moreSteps: isPro ? rest : [],
      hiddenSteps: isPro ? 0 : rest.length,
    };
  }
  return null;
}
