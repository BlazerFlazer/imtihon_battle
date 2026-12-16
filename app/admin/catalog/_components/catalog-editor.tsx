'use client';

import { Crown, EyeOff, Pencil, Plus, Trash2 } from 'lucide-react';
import type { Route } from 'next';
import Link from 'next/link';
import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from '@/components/ui/dialog';
import { Field } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import type { ActionResult } from '@/lib/admin/guard';
import { localize, type LocalizedText } from '@/lib/shared/localized';
import { deleteCatalogNode, saveCatalogNode } from '../actions';
import {
  LocalizedFields,
  SwitchField,
  toLocalizedValue,
  type LocalizedValue,
} from '../../_components/form-bits';

interface TopicRow {
  id: string;
  slug: string;
  title: unknown;
  order: number;
  isPublished: boolean;
  isPremium: boolean;
  questionCount: number;
}
interface SubjectRow {
  id: string;
  slug: string;
  title: unknown;
  icon: string;
  order: number;
  isPublished: boolean;
  topics: TopicRow[];
}
export interface CatalogExamRow {
  id: string;
  slug: string;
  title: unknown;
  order: number;
  isPublished: boolean;
  subjects: SubjectRow[];
}

type Kind = 'exam' | 'subject' | 'topic';
type NodeSource = {
  id: string;
  title: unknown;
  slug?: string;
  icon?: string;
  order?: number;
  isPublished?: boolean;
  isPremium?: boolean;
};
const kindNames: Record<Kind, string> = { exam: 'imtihon', subject: 'fan', topic: 'mavzu' };

interface Draft {
  kind: Kind;
  id?: string;
  parentId?: string;
  slug: string;
  title: LocalizedValue;
  icon: string;
  order: number;
  isPublished: boolean;
  isPremium: boolean;
}

function title(value: unknown) {
  return localize(value as LocalizedText, 'uz') || '—';
}

function report(result: ActionResult) {
  if (result.ok) toast.success(result.message ?? 'Bajarildi');
  else toast.error(result.error);
  return result.ok;
}

export function CatalogEditor({ exams }: { exams: CatalogExamRow[] }) {
  const [draft, setDraft] = useState<Draft | null>(null);
  const [removing, setRemoving] = useState<{ kind: Kind; id: string; name: string } | null>(null);
  const [pending, startTransition] = useTransition();

  const open = (kind: Kind, node?: NodeSource, parentId?: string) =>
    setDraft({
      kind,
      id: node?.id,
      parentId,
      slug: node?.slug ?? '',
      title: toLocalizedValue(node?.title),
      icon: node?.icon ?? 'book-open',
      order: node?.order ?? 0,
      isPublished: node?.isPublished ?? true,
      isPremium: node?.isPremium ?? false,
    });

  const save = () => {
    if (!draft) return;
    startTransition(async () => {
      const base = {
        id: draft.id,
        slug: draft.slug,
        title: draft.title,
        order: draft.order,
        isPublished: draft.isPublished,
      };
      const result = await saveCatalogNode(
        draft.kind === 'exam'
          ? { kind: 'exam', ...base }
          : draft.kind === 'subject'
            ? { kind: 'subject', ...base, parentId: draft.parentId ?? '', icon: draft.icon }
            : {
                kind: 'topic',
                ...base,
                parentId: draft.parentId ?? '',
                isPremium: draft.isPremium,
              },
      );
      if (report(result)) setDraft(null);
    });
  };

  const remove = () => {
    if (!removing) return;
    startTransition(async () => {
      if (report(await deleteCatalogNode(removing.kind, removing.id))) setRemoving(null);
    });
  };

  const actions = (kind: Kind, node: NodeSource, parentId?: string) => (
    <span className="ml-auto flex shrink-0 gap-1">
      <Button
        size="icon"
        variant="ghost"
        aria-label="Tahrirlash"
        onClick={() => open(kind, node, parentId)}
      >
        <Pencil />
      </Button>
      <Button
        size="icon"
        variant="ghost"
        aria-label="Oʻchirish"
        onClick={() => setRemoving({ kind, id: node.id, name: title(node.title) })}
      >
        <Trash2 />
      </Button>
    </span>
  );

  return (
    <div className="mt-6 flex flex-col gap-4">
      <div>
        <Button leftIcon={<Plus />} onClick={() => open('exam')}>
          Imtihon qoʻshish
        </Button>
      </div>
      {exams.map((exam) => (
        <section key={exam.id} className="rounded-card border border-border bg-card p-4">
          <div className="flex items-center gap-2">
            <h2 className="text-xl font-extrabold">{title(exam.title)}</h2>
            <code className="text-sm text-muted-foreground">{exam.slug}</code>
            {!exam.isPublished ? (
              <EyeOff className="size-4 text-muted-foreground" aria-label="Yashirin" />
            ) : null}
            {actions('exam', exam)}
          </div>
          <ul className="mt-3 flex flex-col gap-3">
            {exam.subjects.map((subject) => (
              <li key={subject.id} className="rounded-field border border-border p-3">
                <div className="flex items-center gap-2">
                  <h3 className="font-extrabold">{title(subject.title)}</h3>
                  <code className="text-xs text-muted-foreground">{subject.slug}</code>
                  {!subject.isPublished ? (
                    <EyeOff className="size-4 text-muted-foreground" aria-label="Yashirin" />
                  ) : null}
                  {actions('subject', subject, exam.id)}
                </div>
                <ul className="mt-2 flex flex-col divide-y divide-border">
                  {subject.topics.map((topic) => (
                    <li key={topic.id} className="flex min-h-12 items-center gap-2 py-1 pl-3">
                      <span className="min-w-0 truncate">{title(topic.title)}</span>
                      {topic.isPremium ? (
                        <Badge variant="pro">
                          <Crown className="size-3" aria-hidden="true" /> PRO
                        </Badge>
                      ) : null}
                      {!topic.isPublished ? (
                        <EyeOff className="size-4 text-muted-foreground" aria-label="Yashirin" />
                      ) : null}
                      <Link
                        href={`/admin/questions?topic=${topic.id}` as Route}
                        className="text-sm font-semibold text-primary-ink hover:underline"
                      >
                        {topic.questionCount} ta savol
                      </Link>
                      {actions('topic', topic, subject.id)}
                    </li>
                  ))}
                </ul>
                <Button
                  size="sm"
                  variant="ghost"
                  leftIcon={<Plus />}
                  onClick={() => open('topic', undefined, subject.id)}
                >
                  Mavzu
                </Button>
              </li>
            ))}
          </ul>
          <Button
            size="sm"
            variant="secondary"
            className="mt-3"
            leftIcon={<Plus />}
            onClick={() => open('subject', undefined, exam.id)}
          >
            Fan qoʻshish
          </Button>
        </section>
      ))}

      <Dialog open={draft !== null} onOpenChange={(value) => (!value ? setDraft(null) : undefined)}>
        {draft ? (
          <DialogContent className="max-w-2xl">
            <DialogTitle className="pr-10 text-xl font-extrabold">
              {draft.id ? 'Tahrirlash' : 'Yangi'} {kindNames[draft.kind]}
            </DialogTitle>
            <div className="mt-4 flex max-h-[65dvh] flex-col gap-4 overflow-y-auto pr-1">
              <LocalizedFields
                label="Nomi"
                value={draft.title}
                onChange={(value) => setDraft({ ...draft, title: value })}
              />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <Field label="Slug" hint="masalan: algebra">
                  <Input
                    value={draft.slug}
                    onChange={(event) => setDraft({ ...draft, slug: event.target.value })}
                  />
                </Field>
                <Field label="Tartib">
                  <Input
                    type="number"
                    min={0}
                    value={draft.order}
                    onChange={(event) => setDraft({ ...draft, order: Number(event.target.value) })}
                  />
                </Field>
                {draft.kind === 'subject' ? (
                  <Field label="Ikonka (lucide)">
                    <Input
                      value={draft.icon}
                      onChange={(event) => setDraft({ ...draft, icon: event.target.value })}
                    />
                  </Field>
                ) : null}
              </div>
              <SwitchField
                label="Chop etilgan"
                checked={draft.isPublished}
                onChange={(value) => setDraft({ ...draft, isPublished: value })}
              />
              {draft.kind === 'topic' ? (
                <SwitchField
                  label="Faqat PRO uchun"
                  checked={draft.isPremium}
                  onChange={(value) => setDraft({ ...draft, isPremium: value })}
                />
              ) : null}
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="secondary">Bekor qilish</Button>
              </DialogClose>
              <Button loading={pending} onClick={save}>
                Saqlash
              </Button>
            </DialogFooter>
          </DialogContent>
        ) : null}
      </Dialog>

      <Dialog
        open={removing !== null}
        onOpenChange={(value) => (!value ? setRemoving(null) : undefined)}
      >
        <DialogContent>
          <DialogTitle className="pr-10 text-xl font-extrabold">
            «{removing?.name}» oʻchirilsinmi?
          </DialogTitle>
          <DialogDescription className="mt-2 text-muted-foreground">
            Ichidagi hamma narsa ham oʻchadi: fanlar, mavzular, savollar va ularning statistikasi.
            Buni qaytarib boʻlmaydi. Vaqtincha yashirish uchun «Chop etilgan»ni oʻchiring.
          </DialogDescription>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="secondary">Bekor qilish</Button>
            </DialogClose>
            <Button variant="destructive" loading={pending} onClick={remove}>
              Oʻchirish
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
