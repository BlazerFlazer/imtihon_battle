import { EyeOff, Plus } from 'lucide-react';
import type { Metadata } from 'next';
import { getLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { MathText } from '@/components/math-text';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { topicOptions } from '@/lib/admin/questions';
import { db, type Prisma } from '@/lib/db';
import type { Locale } from '@/lib/shared/constants';
import { localize, type LocalizedText } from '@/lib/shared/localized';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('admin.questions');
  return { title: t('metaTitle') };
}
export const dynamic = 'force-dynamic';

const PAGE_SIZE = 30;

export default async function AdminQuestionsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const { topic = '', q = '', page = '1' } = await searchParams;
  const pageNumber = Math.max(1, Number.parseInt(page, 10) || 1);
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations('admin');
  const search = q.trim().slice(0, 100);
  const where: Prisma.QuestionWhereInput = {
    ...(topic ? { topicId: topic } : {}),
    ...(search
      ? {
          OR: [
            { externalId: { contains: search, mode: 'insensitive' } },
            { text: { path: ['uz'], string_contains: search } },
          ],
        }
      : {}),
  };
  const [topics, total, questions] = await Promise.all([
    topicOptions(locale),
    db.question.count({ where }),
    db.question.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (pageNumber - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      select: {
        id: true,
        externalId: true,
        text: true,
        difficulty: true,
        isPremium: true,
        isPublished: true,
        topicId: true,
        _count: { select: { reports: { where: { status: 'OPEN' } } } },
      },
    }),
  ]);
  const topicLabel = new Map(topics.map((item) => [item.id, item.label]));
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const link = (next: number) =>
    `/admin/questions?topic=${topic}&q=${encodeURIComponent(search)}&page=${next}`;

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-[1.75rem]">{t('questions.metaTitle')}</h1>
          <p className="mt-1 text-muted-foreground">{t('questions.count', { count: total })}</p>
        </div>
        <Button leftIcon={<Plus />} asChild>
          <Link href={`/admin/questions/new${topic ? `?topic=${topic}` : ''}`}>
            {t('questions.new')}
          </Link>
        </Button>
      </div>

      <form className="mt-4 flex flex-col gap-2 sm:flex-row" action="/admin/questions">
        <select
          name="topic"
          defaultValue={topic}
          className="min-h-12 rounded-field border border-input bg-card px-3 text-sm sm:max-w-md"
          aria-label={t('questions.topic')}
        >
          <option value="">{t('questions.allTopics')}</option>
          {topics.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>
        <input
          name="q"
          defaultValue={search}
          placeholder={t('questions.searchPlaceholder')}
          className="min-h-12 flex-1 rounded-field border border-input bg-card px-3 text-sm"
          aria-label={t('search')}
        />
        <Button type="submit" variant="secondary">
          {t('search')}
        </Button>
      </form>

      <ul className="mt-4 flex flex-col divide-y divide-dashed divide-border rounded-card border-2 border-border-strong bg-card">
        {questions.map((question) => (
          <li key={question.id}>
            <Link
              href={`/admin/questions/${question.id}`}
              className="flex flex-col gap-1 px-4 py-3 hover:bg-muted/50"
            >
              <span className="line-clamp-2 font-semibold">
                <MathText text={localize(question.text as LocalizedText, locale)} />
              </span>
              <span className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span>{topicLabel.get(question.topicId)}</span>
                {question.externalId ? <code>{question.externalId}</code> : null}
                <Badge variant="neutral">{question.difficulty}</Badge>
                {question.isPremium ? <Badge variant="pro">PRO</Badge> : null}
                {!question.isPublished ? (
                  <EyeOff className="size-4" aria-label={t('hidden')} />
                ) : null}
                {question._count.reports > 0 ? (
                  <Badge variant="error">
                    {t('questions.reportsN', { count: question._count.reports })}
                  </Badge>
                ) : null}
              </span>
            </Link>
          </li>
        ))}
        {questions.length === 0 ? (
          <li className="p-6 text-center font-hand text-xl leading-snug text-primary-ink">
            {t('questions.nothing')}
          </li>
        ) : null}
      </ul>

      {pages > 1 ? (
        <nav className="mt-4 flex items-center justify-center gap-2" aria-label={t('pages')}>
          {pageNumber > 1 ? (
            <Button size="sm" variant="secondary" asChild>
              <Link href={link(pageNumber - 1)}>{t('prev')}</Link>
            </Button>
          ) : null}
          <span className="text-sm font-semibold tabular-nums">
            {pageNumber} / {pages}
          </span>
          {pageNumber < pages ? (
            <Button size="sm" variant="secondary" asChild>
              <Link href={link(pageNumber + 1)}>{t('next')}</Link>
            </Button>
          ) : null}
        </nav>
      ) : null}
    </>
  );
}
