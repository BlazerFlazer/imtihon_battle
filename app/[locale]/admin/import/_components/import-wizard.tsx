'use client';

import { CheckCircle2, Download, FileUp, Upload, XCircle } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRef, useState, useTransition } from 'react';
import { toast } from 'sonner';
import { MathText } from '@/components/math-text';
import { Button } from '@/components/ui/button';
import type { ImportCheck } from '@/lib/admin/import';
import {
  IMPORT_EXAMPLE,
  parseCsv,
  rowsToObjects,
  toCsv,
  type ImportRow,
} from '@/lib/admin/import-format';
import { commitImport, previewImport } from '../actions';

type Check = Omit<ImportCheck, 'data'>;

async function readFile(file: File): Promise<ImportRow[]> {
  if (/\.xlsx$/i.test(file.name)) {
    const { readSheet } = await import('read-excel-file/browser');
    const sheet = await readSheet(file);
    return rowsToObjects(
      sheet.map((row) => row.map((cell) => (cell === null ? '' : String(cell)))),
    );
  }
  return rowsToObjects(parseCsv(await file.text()));
}

export function ImportWizard({ topicPaths }: { topicPaths: { path: string; label: string }[] }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const t = useTranslations('admin.import');
  const [fileName, setFileName] = useState<string | null>(null);
  const [rows, setRows] = useState<ImportRow[]>([]);
  const [checks, setChecks] = useState<Check[] | null>(null);
  const [pending, startTransition] = useTransition();

  const downloadTemplate = () => {
    const blob = new Blob([`﻿${toCsv([IMPORT_EXAMPLE])}`], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = Object.assign(document.createElement('a'), {
      href: url,
      download: t('templateName'),
    });
    link.click();
    URL.revokeObjectURL(url);
  };

  const onFile = (file: File | undefined) => {
    if (!file) return;
    setFileName(file.name);
    setChecks(null);
    startTransition(async () => {
      try {
        const parsed = await readFile(file);
        if (parsed.length === 0) {
          toast.error(t('empty'));
          return;
        }
        setRows(parsed);
        const result = await previewImport(parsed);
        if (!result.ok) toast.error(result.error);
        else setChecks(result.checks ?? []);
      } catch (error) {
        console.error(error);
        toast.error(t('readFailed'));
      }
    });
  };

  const commit = () =>
    startTransition(async () => {
      const result = await commitImport(rows);
      if (result.ok) {
        toast.success(result.message ?? t('finished'));
        setChecks(null);
        setRows([]);
        setFileName(null);
        if (inputRef.current) inputRef.current.value = '';
      } else toast.error(result.error);
    });

  const valid = checks?.filter((check) => check.ok).length ?? 0;
  const invalid = (checks?.length ?? 0) - valid;

  return (
    <div className="mt-6 flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button
          leftIcon={<FileUp />}
          onClick={() => inputRef.current?.click()}
          loading={pending && !checks}
        >
          {t('pick')}
        </Button>
        <Button variant="secondary" leftIcon={<Download />} onClick={downloadTemplate}>
          {t('template')}
        </Button>
        <input
          ref={inputRef}
          type="file"
          accept=".csv,.xlsx,text/csv"
          className="sr-only"
          aria-label={t('file')}
          onChange={(event) => onFile(event.target.files?.[0])}
        />
      </div>

      <details className="rounded-card border border-border p-4 text-sm">
        <summary className="cursor-pointer font-bold">{t('columns')}</summary>
        <p className="mt-2 text-muted-foreground">{t('columnsText')}</p>
        <ul className="mt-2 grid grid-cols-1 gap-1 sm:grid-cols-2">
          {topicPaths.map((topic) => (
            <li key={topic.path}>
              <code className="font-semibold">{topic.path}</code>{' '}
              <span className="text-muted-foreground">— {topic.label}</span>
            </li>
          ))}
        </ul>
      </details>

      {checks ? (
        <section aria-labelledby="preview-title">
          <div className="flex flex-wrap items-center gap-3">
            <h2 id="preview-title" className="text-lg">
              {t('rows', { file: fileName ?? '', count: checks.length })}
            </h2>
            <span className="text-sm font-bold text-success-ink">
              {t('valid', { count: valid })}
            </span>
            {invalid > 0 ? (
              <span className="text-sm font-bold text-error-ink">
                {t('invalid', { count: invalid })}
              </span>
            ) : null}
            <Button
              className="sm:ml-auto"
              leftIcon={<Upload />}
              disabled={invalid > 0 || valid === 0}
              loading={pending}
              onClick={commit}
            >
              {t('commit', { count: valid })}
            </Button>
          </div>
          <ul className="mt-3 flex flex-col divide-y divide-dashed divide-border rounded-card border-2 border-border-strong bg-card">
            {checks.map((check) => (
              <li key={check.line} className="flex gap-3 px-4 py-3 text-sm">
                {check.ok ? (
                  <CheckCircle2 className="size-5 shrink-0 text-success-ink" aria-label={t('ok')} />
                ) : (
                  <XCircle className="size-5 shrink-0 text-error-ink" aria-label={t('bad')} />
                )}
                <span className="w-14 shrink-0 font-bold text-muted-foreground tabular-nums">
                  {t('line', { line: check.line })}
                </span>
                {check.ok && check.preview ? (
                  <span className="min-w-0">
                    <span className="line-clamp-2 font-semibold">
                      <MathText text={check.preview.text} />
                    </span>
                    <span className="text-muted-foreground">
                      {check.preview.topic} · {t('answer', { letter: check.preview.correct })}
                      {check.preview.externalId ? ` · ${check.preview.externalId}` : ''}
                    </span>
                  </span>
                ) : (
                  <span className="text-error-ink">{check.error}</span>
                )}
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
