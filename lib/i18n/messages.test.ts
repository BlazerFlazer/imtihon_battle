import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

type Tree = { [key: string]: string | Tree };

const load = (locale: string): Tree =>
  JSON.parse(readFileSync(new URL(`../../messages/${locale}.json`, import.meta.url), 'utf8'));

/** "a.b.c" for every leaf string. */
function leaves(tree: Tree, prefix = ''): Map<string, string> {
  const out = new Map<string, string>();
  for (const [key, value] of Object.entries(tree)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'string') out.set(path, value);
    else for (const [leaf, text] of leaves(value, path)) out.set(leaf, text);
  }
  return out;
}

/** Placeholder names of an ICU message ({name}, {count, plural, …}, <tag>), not plural branches. */
function placeholders(message: string): string[] {
  const names = new Set<string>();
  for (const match of message.matchAll(
    /(?<!(?:zero|one|two|few|many|other|=\d+)\s*)\{\s*([a-zA-Z]\w*)\s*[,}]/g,
  ))
    names.add(match[1]!);
  for (const match of message.matchAll(/<([a-zA-Z]\w*)>/g)) names.add(`<${match[1]}>`);
  return [...names].sort();
}

const uz = leaves(load('uz'));

for (const locale of ['ru', 'en']) {
  const other = leaves(load(locale));

  test(`${locale} has exactly the uz keys`, () => {
    const missing = [...uz.keys()].filter((key) => !other.has(key));
    const extra = [...other.keys()].filter((key) => !uz.has(key));
    assert.deepEqual({ missing, extra }, { missing: [], extra: [] });
  });

  test(`${locale} uses the same placeholders as uz`, () => {
    const mismatched = [...uz].flatMap(([key, text]) => {
      const translated = other.get(key);
      if (translated === undefined) return [];
      const a = placeholders(text).join(',');
      const b = placeholders(translated).join(',');
      return a === b ? [] : [`${key}: uz {${a}} vs ${locale} {${b}}`];
    });
    assert.deepEqual(mismatched, []);
  });
}
