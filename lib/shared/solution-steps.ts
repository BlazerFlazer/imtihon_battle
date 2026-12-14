/**
 * Splits "1) … . 2) … . 3) …" into steps. A step marker only counts at the start or right after
 * a sentence end, and the numbers must run 1, 2, 3…, so "(x − 4) = 0" inside a step stays intact.
 */
export function splitSteps(text: string): string[] | null {
  if (!/^1\)\s/.test(text)) return null;
  const parts = text.split(/(?<=[.!?;:])\s+(?=\d+\)\s)/);
  const steps: string[] = [];
  for (const [index, part] of parts.entries()) {
    const match = /^(\d+)\)\s+([\s\S]*)$/.exec(part);
    if (!match || Number(match[1]) !== index + 1) return null;
    steps.push((match[2] ?? '').trim());
  }
  return steps.length >= 2 ? steps : null;
}
