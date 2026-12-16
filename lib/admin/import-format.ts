/** Columns of the question import file (CSV or Excel), in template order. */
export const IMPORT_COLUMNS = [
  'external_id',
  'topic',
  'difficulty',
  'premium',
  'text_uz',
  'text_ru',
  'text_en',
  'a_uz',
  'a_ru',
  'a_en',
  'b_uz',
  'b_ru',
  'b_en',
  'c_uz',
  'c_ru',
  'c_en',
  'd_uz',
  'd_ru',
  'd_en',
  'correct',
  'explanation_uz',
  'explanation_ru',
  'explanation_en',
  'solution_uz',
  'solution_ru',
  'image_url',
] as const;

export type ImportRow = Partial<Record<(typeof IMPORT_COLUMNS)[number], string>>;

export const IMPORT_EXAMPLE: ImportRow = {
  external_id: 'math-algebra-001',
  topic: 'dtm/matematika/algebra',
  difficulty: 'MEDIUM',
  premium: 'no',
  text_uz: '$x^2 = 49$ tenglamaning musbat ildizini toping.',
  text_ru: 'Найдите положительный корень уравнения $x^2 = 49$.',
  a_uz: '5',
  b_uz: '6',
  c_uz: '7',
  d_uz: '8',
  correct: 'C',
  explanation_uz: '$7^2 = 49$, demak $x = 7$.',
  explanation_ru: '$7^2 = 49$, значит $x = 7$.',
};

export const MAX_IMPORT_ROWS = 500;

/** Minimal RFC 4180 CSV reader (quotes, doubled quotes, newlines inside quotes; , or ;). */
export function parseCsv(input: string): string[][] {
  const text = input.replace(/^﻿/, '');
  const firstLine = text.split(/\r?\n/, 1)[0] ?? '';
  const delimiter =
    (firstLine.match(/;/g)?.length ?? 0) > (firstLine.match(/,/g)?.length ?? 0) ? ';' : ',';
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else if (char === '"') quoted = false;
      else cell += char;
    } else if (char === '"') quoted = true;
    else if (char === delimiter) {
      row.push(cell);
      cell = '';
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && text[i + 1] === '\n') i += 1;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else cell += char;
  }
  if (cell !== '' || row.length > 0) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((cells) => cells.some((value) => value.trim() !== ''));
}

/** Header row → objects keyed by known column names (unknown columns are ignored). */
export function rowsToObjects(table: string[][]): ImportRow[] {
  const [header, ...body] = table;
  if (!header) return [];
  const keys = header.map((name) => name.trim().toLowerCase());
  return body.map((cells) => {
    const row: ImportRow = {};
    keys.forEach((key, index) => {
      if ((IMPORT_COLUMNS as readonly string[]).includes(key)) {
        row[key as keyof ImportRow] = (cells[index] ?? '').trim();
      }
    });
    return row;
  });
}

export function toCsv(rows: ImportRow[]): string {
  const escape = (value: string) =>
    /[",\n;]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
  return [
    IMPORT_COLUMNS.join(','),
    ...rows.map((row) => IMPORT_COLUMNS.map((column) => escape(row[column] ?? '')).join(',')),
  ].join('\n');
}
