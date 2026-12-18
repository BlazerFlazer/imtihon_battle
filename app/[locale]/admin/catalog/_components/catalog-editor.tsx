'use client';

import { AnimatePresence, Reorder, useDragControls, useReducedMotion } from 'framer-motion';
import { Crown, EyeOff, GripVertical, Pencil, Plus, Trash2 } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { useEffect, useRef, useState, useTransition, type ReactNode } from 'react';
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
import { exit, spring } from '@/lib/motion';
import type { Locale } from '@/lib/shared/constants';
import { localize, type LocalizedText } from '@/lib/shared/localized';
import { deleteCatalogNode, reorderTopics, saveCatalogNode } from '../actions';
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

export function CatalogEditor({ exams }: { exams: CatalogExamRow[] }) {
  const t = useTranslations('admin');
  const tc = useTranslations('common');
  const locale = useLocale() as Locale;
  const title = (value: unknown) => localize(value as LocalizedText, locale) || '—';
  const report = (result: ActionResult) => {
    if (result.ok) toast.success(result.message ?? t('done'));
    else toast.error(result.error);
    return result.ok;
  };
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
        aria-label={t('edit')}
        onClick={() => open(kind, node, parentId)}
      >
        <Pencil />
      </Button>
      <Button
        size="icon"
        variant="ghost"
        aria-label={t('delete')}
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
          {t('catalog.addExam')}
        </Button>
      </div>
      {exams.map((exam) => (
        <section key={exam.id} className="rounded-card border-2 border-border-strong bg-card p-4">
          <div className="flex items-center gap-2">
            <h2 className="text-xl">{title(exam.title)}</h2>
            <code className="text-sm text-muted-foreground">{exam.slug}</code>
            {!exam.isPublished ? (
              <EyeOff className="size-4 text-muted-foreground" aria-label={t('hidden')} />
            ) : null}
            {actions('exam', exam)}
          </div>
          <ul className="mt-3 flex flex-col gap-3">
            {exam.subjects.map((subject) => (
              <li key={subject.id} className="rounded-field border border-border p-3">
                <div className="flex items-center gap-2">
                  <h3 className="text-base">{title(subject.title)}</h3>
                  <code className="text-xs text-muted-foreground">{subject.slug}</code>
                  {!subject.isPublished ? (
                    <EyeOff className="size-4 text-muted-foreground" aria-label={t('hidden')} />
                  ) : null}
                  {actions('subject', subject, exam.id)}
                </div>
                <TopicList
                  subjectId={subject.id}
                  topics={subject.topics}
                  onReordered={report}
                  renderRow={(topic) => (
                    <>
                      <span className="min-w-0 truncate">{title(topic.title)}</span>
                      {topic.isPremium ? (
                        <Badge variant="pro">
                          <Crown className="size-3" aria-hidden="true" /> PRO
                        </Badge>
                      ) : null}
                      {!topic.isPublished ? (
                        <EyeOff className="size-4 text-muted-foreground" aria-label={t('hidden')} />
                      ) : null}
                      <Link
                        href={`/admin/questions?topic=${topic.id}`}
                        className="text-sm font-semibold text-primary-ink hover:underline"
                      >
                        {t('catalog.questionsN', { count: topic.questionCount })}
                      </Link>
                      {actions('topic', topic, subject.id)}
                    </>
                  )}
                />
                <Button
                  size="sm"
                  variant="ghost"
                  leftIcon={<Plus />}
                  onClick={() => open('topic', undefined, subject.id)}
                >
                  {t('catalog.addTopic')}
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
            {t('catalog.addSubject')}
          </Button>
        </section>
      ))}

      <Dialog open={draft !== null} onOpenChange={(value) => (!value ? setDraft(null) : undefined)}>
        {draft ? (
          <DialogContent className="max-w-2xl">
            <DialogTitle className="pr-10 text-xl">
              {draft.id
                ? t(`catalog.editTitle.${draft.kind}`)
                : t(`catalog.newTitle.${draft.kind}`)}
            </DialogTitle>
            <div className="mt-4 flex max-h-[65dvh] flex-col gap-4 overflow-y-auto pr-1">
              <LocalizedFields
                label={t('catalog.name')}
                value={draft.title}
                onChange={(value) => setDraft({ ...draft, title: value })}
              />
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <Field label="Slug" hint={t('catalog.slugHint')}>
                  <Input
                    value={draft.slug}
                    onChange={(event) => setDraft({ ...draft, slug: event.target.value })}
                  />
                </Field>
                <Field label={t('catalog.order')}>
                  <Input
                    type="number"
                    min={0}
                    value={draft.order}
                    onChange={(event) => setDraft({ ...draft, order: Number(event.target.value) })}
                  />
                </Field>
                {draft.kind === 'subject' ? (
                  <Field label={t('catalog.icon')}>
                    <Input
                      value={draft.icon}
                      onChange={(event) => setDraft({ ...draft, icon: event.target.value })}
                    />
                  </Field>
                ) : null}
              </div>
              <SwitchField
                label={t('published')}
                checked={draft.isPublished}
                onChange={(value) => setDraft({ ...draft, isPublished: value })}
              />
              {draft.kind === 'topic' ? (
                <SwitchField
                  label={t('catalog.proOnly')}
                  checked={draft.isPremium}
                  onChange={(value) => setDraft({ ...draft, isPremium: value })}
                />
              ) : null}
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button variant="secondary">{tc('cancel')}</Button>
              </DialogClose>
              <Button loading={pending} onClick={save}>
                {t('save')}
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
          <DialogTitle className="pr-10 text-xl">
            {t('catalog.deleteTitle', { name: removing?.name ?? '' })}
          </DialogTitle>
          <DialogDescription className="mt-2 text-muted-foreground">
            {t('catalog.deleteText')}
          </DialogDescription>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="secondary">{tc('cancel')}</Button>
            </DialogClose>
            <Button variant="destructive" loading={pending} onClick={remove}>
              {t('delete')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/**
 * Topics of one subject. Drag a row by its handle: it lifts (scales up, tilts, casts a deeper
 * shadow) and the others make room; dropping it saves the new order. A deleted topic flushes
 * red, slides out into a blur, then the rows below close the gap.
 */
function TopicList({
  subjectId,
  topics,
  renderRow,
  onReordered,
}: {
  subjectId: string;
  topics: TopicRow[];
  renderRow: (topic: TopicRow) => ReactNode;
  onReordered: (result: ActionResult) => boolean;
}) {
  const [order, setOrder] = useState(() => topics.map((topic) => topic.id));
  const saved = useRef(order);
  const incoming = topics.map((topic) => topic.id).join(',');
  useEffect(() => {
    const ids = incoming ? incoming.split(',') : [];
    saved.current = ids;
    setOrder(ids);
  }, [incoming]);

  const byId = new Map(topics.map((topic) => [topic.id, topic]));
  const rows = order.map((id) => byId.get(id)).filter((topic): topic is TopicRow => !!topic);

  const commit = () => {
    if (order.join(',') === saved.current.join(',')) return;
    const previous = saved.current;
    saved.current = order;
    void reorderTopics(subjectId, order).then((result) => {
      if (!onReordered(result)) {
        saved.current = previous;
        setOrder(previous);
      }
    });
  };

  return (
    <Reorder.Group
      axis="y"
      values={order}
      onReorder={setOrder}
      className="mt-2 flex flex-col divide-y divide-dashed divide-border"
    >
      <AnimatePresence initial={false}>
        {rows.map((topic) => (
          <TopicItem key={topic.id} id={topic.id} onDrop={commit}>
            {renderRow(topic)}
          </TopicItem>
        ))}
      </AnimatePresence>
    </Reorder.Group>
  );
}

function TopicItem({
  id,
  onDrop,
  children,
}: {
  id: string;
  onDrop: () => void;
  children: ReactNode;
}) {
  const t = useTranslations('admin.catalog');
  const controls = useDragControls();
  const reduce = useReducedMotion();
  return (
    <Reorder.Item
      value={id}
      dragListener={false}
      dragControls={controls}
      onDragEnd={onDrop}
      transition={spring.smooth}
      whileDrag={
        reduce
          ? { opacity: 0.85 }
          : { scale: 1.02, rotate: 0.6, boxShadow: '4px 8px 0 var(--edge)', zIndex: 10 }
      }
      exit={
        reduce
          ? { opacity: 0, transition: { duration: 0.15 } }
          : {
              backgroundColor: [
                'rgba(229, 72, 77, 0)',
                'rgba(229, 72, 77, 0.2)',
                'rgba(229, 72, 77, 0.2)',
              ],
              x: [0, 0, 96],
              opacity: [1, 1, 0],
              filter: ['blur(0px)', 'blur(0px)', 'blur(4px)'],
              transition: { ...exit(0.36), times: [0, 0.3, 1] },
            }
      }
      className="relative flex min-h-12 items-center gap-2 rounded-[6px] bg-card py-1 pl-1"
    >
      <button
        type="button"
        aria-label={t('dragTopic')}
        title={t('dragTopic')}
        onPointerDown={(event) => controls.start(event)}
        className="grid size-8 shrink-0 cursor-grab touch-none place-items-center rounded-[6px] text-muted-foreground hover:bg-muted active:cursor-grabbing"
      >
        <GripVertical className="size-4" aria-hidden="true" />
      </button>
      {children}
    </Reorder.Item>
  );
}
