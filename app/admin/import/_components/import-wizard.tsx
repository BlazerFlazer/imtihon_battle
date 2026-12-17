'use client';

import { CheckCircle2, Download, FileUp, Upload, XCircle } from 'lucide-react';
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
  const [fileName, setFileName] = useState<string | null>(null);
  const [rows, setRows] = useState<ImportRow[]>([]);
  const [checks, setChecks] = useState<Check[] | null>(null);
  const [pending, startTransition] = useTransition();

  const downloadTemplate = () => {
    const blob = new Blob([`﻿${toCsv([IMPORT_EXAMPLE])}`], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = Object.assign(document.createElement('a'), {
      href: url,
      download: 'savollar-shablon.csv',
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
          toast.error('Faylda maʼlumot topilmadi (birinchi qator — sarlavhalar).');
          return;
        }
        setRows(parsed);
        const result = await previewImport(parsed);
        if (!result.ok) toast.error(result.error);
        else setChecks(result.checks ?? []);
      } catch (error) {
        console.error(error);
        toast.error('Faylni oʻqib boʻlmadi. CSV (UTF-8) yoki .xlsx ekanini tekshiring.');
      }
    });
  };

  const commit = () =>
    startTransition(async () => {
      const result = await commitImport(rows);
      if (result.ok) {
        toast.success(result.message ?? 'Import tugadi');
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
          Fayl tanlash
        </Button>
        <Button variant="secondary" leftIcon={<Download />} onClick={downloadTemplate}>
          Shablon (CSV)
        </Button>
        <input
          ref={inputRef}
          type="file"
          accept=".csv,.xlsx,text/csv"
          className="sr-only"
          aria-label="Import fayli"
          onChange={(event) => onFile(event.target.files?.[0])}
        />
      </div>

      <details className="rounded-card border border-border p-4 text-sm">
        <summary className="cursor-pointer font-bold">Ustunlar va mavzu yoʻllari</summary>
        <p className="mt-2 text-muted-foreground">
          Majburiy: topic, savol matni, 4 ta variant, correct (A–D) va izoh — har biri kamida bitta
          tilda (_uz, _ru yoki _en). Formulalar: $…$. premium: yes/no. difficulty: EASY / MEDIUM /
          HARD.
        </p>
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
              {fileName}: {checks.length} ta qator
            </h2>
            <span className="text-sm font-bold text-success-ink">{valid} ta toʻgʻri</span>
            {invalid > 0 ? (
              <span className="text-sm font-bold text-error-ink">{invalid} ta xato</span>
            ) : null}
            <Button
              className="sm:ml-auto"
              leftIcon={<Upload />}
              disabled={invalid > 0 || valid === 0}
              loading={pending}
              onClick={commit}
            >
              {valid} ta savolni import qilish
            </Button>
          </div>
          <ul className="mt-3 flex flex-col divide-y divide-dashed divide-border rounded-card border-2 border-border-strong bg-card">
            {checks.map((check) => (
              <li key={check.line} className="flex gap-3 px-4 py-3 text-sm">
                {check.ok ? (
                  <CheckCircle2 className="size-5 shrink-0 text-success-ink" aria-label="Toʻgʻri" />
                ) : (
                  <XCircle className="size-5 shrink-0 text-error-ink" aria-label="Xato" />
                )}
                <span className="w-14 shrink-0 font-bold text-muted-foreground tabular-nums">
                  {check.line}-qator
                </span>
                {check.ok && check.preview ? (
                  <span className="min-w-0">
                    <span className="line-clamp-2 font-semibold">
                      <MathText text={check.preview.text} />
                    </span>
                    <span className="text-muted-foreground">
                      {check.preview.topic} · javob {check.preview.correct}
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
