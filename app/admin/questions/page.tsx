import { EyeOff, Plus } from 'lucide-react';
import type { Metadata, Route } from 'next';
import Link from 'next/link';
import { MathText } from '@/components/math-text';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { topicOptions } from '@/lib/admin/questions';
import { db, type Prisma } from '@/lib/db';
import { localize, type LocalizedText } from '@/lib/shared/localized';

export const metadata: Metadata = { title: 'Savollar' };
export const dynamic = 'force-dynamic';

const PAGE_SIZE = 30;

export default async function AdminQuestionsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  const { topic = '', q = '', page = '1' } = await searchParams;
  const pageNumber = Math.max(1, Number.parseInt(page, 10) || 1);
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
    topicOptions(),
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
    `/admin/questions?topic=${topic}&q=${encodeURIComponent(search)}&page=${next}` as Route;

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-[1.75rem]">Savollar</h1>
          <p className="mt-1 text-muted-foreground">{total} ta savol</p>
        </div>
        <Button leftIcon={<Plus />} asChild>
          <Link href={`/admin/questions/new${topic ? `?topic=${topic}` : ''}` as Route}>
            Yangi savol
          </Link>
        </Button>
      </div>

      <form className="mt-4 flex flex-col gap-2 sm:flex-row" action="/admin/questions">
        <select
          name="topic"
          defaultValue={topic}
          className="min-h-12 rounded-field border border-input bg-card px-3 text-sm sm:max-w-md"
          aria-label="Mavzu"
        >
          <option value="">Barcha mavzular</option>
          {topics.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>
        <input
          name="q"
          defaultValue={search}
          placeholder="Matn yoki externalId"
          className="min-h-12 flex-1 rounded-field border border-input bg-card px-3 text-sm"
          aria-label="Qidirish"
        />
        <Button type="submit" variant="secondary">
          Qidirish
        </Button>
      </form>

      <ul className="mt-4 flex flex-col divide-y divide-dashed divide-border rounded-card border-2 border-border-strong bg-card">
        {questions.map((question) => (
          <li key={question.id}>
            <Link
              href={`/admin/questions/${question.id}` as Route}
              className="flex flex-col gap-1 px-4 py-3 hover:bg-muted/50"
            >
              <span className="line-clamp-2 font-semibold">
                <MathText text={localize(question.text as LocalizedText, 'uz')} />
              </span>
              <span className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span>{topicLabel.get(question.topicId)}</span>
                {question.externalId ? <code>{question.externalId}</code> : null}
                <Badge variant="neutral">{question.difficulty}</Badge>
                {question.isPremium ? <Badge variant="pro">PRO</Badge> : null}
                {!question.isPublished ? <EyeOff className="size-4" aria-label="Yashirin" /> : null}
                {question._count.reports > 0 ? (
                  <Badge variant="error">{question._count.reports} shikoyat</Badge>
                ) : null}
              </span>
            </Link>
          </li>
        ))}
        {questions.length === 0 ? (
          <li className="p-6 text-center font-hand text-xl leading-snug text-primary-ink">
            Hech narsa topilmadi.
          </li>
        ) : null}
      </ul>

      {pages > 1 ? (
        <nav className="mt-4 flex items-center justify-center gap-2" aria-label="Sahifalar">
          {pageNumber > 1 ? (
            <Button size="sm" variant="secondary" asChild>
              <Link href={link(pageNumber - 1)}>Oldingi</Link>
            </Button>
          ) : null}
          <span className="text-sm font-semibold tabular-nums">
            {pageNumber} / {pages}
          </span>
          {pageNumber < pages ? (
            <Button size="sm" variant="secondary" asChild>
              <Link href={link(pageNumber + 1)}>Keyingi</Link>
            </Button>
          ) : null}
        </nav>
      ) : null}
    </>
  );
}
