import { splitSteps } from '@/lib/shared/solution-steps';

export function SolutionText({ text }: { text: string }) {
  const steps = splitSteps(text);
  if (!steps) return <p className="whitespace-pre-line">{text}</p>;
  return (
    <ol className="flex flex-col">
      {steps.map((step, index) => (
        <li key={index} className="flex gap-3">
          {/* Step numbers written in pen, like working on a solution sheet. */}
          <span
            aria-hidden="true"
            className="w-5 shrink-0 text-right font-hand text-xl leading-8 text-primary-ink"
          >
            {index + 1})
          </span>
          <span>{step}</span>
        </li>
      ))}
    </ol>
  );
}
