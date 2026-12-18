import { splitSteps } from '@/lib/shared/solution-steps';

export function SolutionText({ text }: { text: string }) {
  const steps = splitSteps(text);
  if (!steps) return <p className="whitespace-pre-line">{text}</p>;
  return (
    <ol className="flex flex-col gap-2">
      {steps.map((step, index) => (
        <li key={index} className="grid grid-cols-[2rem_1fr] gap-2">
          <span aria-hidden="true" className="pt-0.5 data text-sm text-ink-soft">
            {index + 1}.
          </span>
          <span>{step}</span>
        </li>
      ))}
    </ol>
  );
}
