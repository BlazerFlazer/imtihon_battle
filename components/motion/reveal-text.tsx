import { Fragment, type CSSProperties, type ReactNode } from 'react';

/**
 * A heading that writes itself in: words come up one after another out of a blur. Pure CSS, so
 * it plays on the first paint without waiting for JavaScript, once per page view. `delay` (ms)
 * lets a second line trail the first.
 *
 * `text` may be a raw message with `<mark>…</mark>` (the highlighter) and `{name}` placeholders,
 * filled from `values` as plain text, e.g. `t.raw('hello')` with `{ name }`.
 */
export function RevealText({
  text,
  values,
  delay = 0,
  step = 45,
  className,
  markClassName = 'mark-marker',
}: {
  text: string;
  values?: Record<string, string | number>;
  delay?: number;
  step?: number;
  className?: string;
  markClassName?: string;
}) {
  const fill = (part: string) =>
    part.replace(/\{(\w+)\}/g, (whole, key: string) =>
      values && key in values ? String(values[key]) : whole,
    );
  // Split into plain and highlighted runs: "a b <mark>c d</mark> e".
  const runs = text
    .split(/(<mark>[\s\S]*?<\/mark>)/)
    .filter(Boolean)
    .map((part) =>
      part.startsWith('<mark>')
        ? { marked: true, words: fill(part.slice(6, -7)) }
        : { marked: false, words: fill(part) },
    );

  let index = 0;
  const wordsOf = (run: string): ReactNode[] => {
    const parts = run.split(/(\s+)/);
    return parts.map((part, i) => {
      if (!part) return null;
      if (/^\s+$/.test(part)) return <Fragment key={i}> </Fragment>;
      const style = { '--reveal-delay': `${delay + index++ * step}ms` } as CSSProperties;
      return (
        <span key={i} className="reveal-word" style={style}>
          {part}
        </span>
      );
    });
  };

  const plain = runs.map((run) => run.words).join('');
  return (
    <span className={className}>
      {/* Screen readers get the sentence whole, not word by word. */}
      <span className="sr-only">{plain}</span>
      <span aria-hidden="true">
        {runs.map((run, i) =>
          run.marked ? (
            <span key={i} className={markClassName}>
              {wordsOf(run.words)}
            </span>
          ) : (
            <Fragment key={i}>{wordsOf(run.words)}</Fragment>
          ),
        )}
      </span>
    </span>
  );
}

/** How long (ms) a RevealText of `text` takes to start its last word, to chain a second line. */
export function revealSpan(text: string, step = 45): number {
  return (
    text
      .replace(/<\/?mark>/g, '')
      .split(/\s+/)
      .filter(Boolean).length * step
  );
}
