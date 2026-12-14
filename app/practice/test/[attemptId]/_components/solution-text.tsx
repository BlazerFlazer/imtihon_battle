import { splitSteps } from '@/lib/shared/solution-steps';

export function SolutionText({ text }: { text: string }) {
  const steps = splitSteps(text);
  if (!steps) return <p className="whitespace-pre-line">{text}</p>;
  return (
    <ol className="flex flex-col gap-2">
      {steps.map((step, index) => (
        <li key={index} className="flex gap-3">
          <span
            aria-hidden="true"
            className="grid size-6 shrink-0 place-items-center rounded-full bg-primary-soft text-xs font-extrabold text-primary-ink"
          >
            {index + 1}
          </span>
          <span className="pt-0.5">{step}</span>
        </li>
      ))}
    </ol>
  );
}
