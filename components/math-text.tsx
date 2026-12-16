import katex from 'katex';
import 'katex/dist/katex.min.css';

/**
 * Text with TeX formulas: `$…$` inline, `$$…$$` on its own line. Plain text stays text nodes;
 * KaTeX escapes everything it renders (trust is off), so question text cannot inject HTML.
 */
export function MathText({ text, className }: { text: string; className?: string }) {
  if (!text.includes('$')) return <span className={className}>{text}</span>;
  const parts = text.split(/(\$\$[^$]+\$\$|\$[^$\n]+\$)/g);
  return (
    <span className={className}>
      {parts.map((part, index) => {
        const display = part.startsWith('$$') && part.endsWith('$$') && part.length > 4;
        const inline = !display && part.startsWith('$') && part.endsWith('$') && part.length > 2;
        if (!display && !inline) return part;
        const source = display ? part.slice(2, -2) : part.slice(1, -1);
        const html = katex.renderToString(source, {
          displayMode: display,
          throwOnError: false,
          trust: false,
          output: 'html',
        });
        return <span key={index} dangerouslySetInnerHTML={{ __html: html }} />;
      })}
    </span>
  );
}
