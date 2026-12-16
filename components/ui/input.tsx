import { forwardRef, type InputHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

// A line on a printed form: no box, just the line you write on; focus turns it into blue pen.
const fieldClasses = [
  'w-full rounded-t-field rounded-b-none border-0 border-b-2 border-input bg-transparent px-1 text-base text-foreground',
  'placeholder:text-muted-foreground',
  'transition-[border-color,background-color] duration-150 ease-out outline-none',
  'hover:border-border-strong',
  'focus-visible:border-ring focus-visible:bg-primary-soft/40',
  'aria-invalid:border-error-ink aria-invalid:bg-error-soft/40',
  'disabled:cursor-not-allowed disabled:opacity-50',
];

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  function Input({ className, type = 'text', ...props }, ref) {
    return (
      <input ref={ref} type={type} className={cn(fieldClasses, 'h-12', className)} {...props} />
    );
  },
);

export const Textarea = forwardRef<
  HTMLTextAreaElement,
  TextareaHTMLAttributes<HTMLTextAreaElement>
>(function Textarea({ className, rows = 4, ...props }, ref) {
  return (
    <textarea
      ref={ref}
      rows={rows}
      className={cn(
        fieldClasses,
        // Ruled lines under the text, like a notebook page.
        'min-h-24 resize-y bg-[linear-gradient(transparent_calc(1.75rem-1px),var(--grid-major)_calc(1.75rem-1px))] bg-size-[100%_1.75rem] bg-local py-1 leading-7',
        className,
      )}
      {...props}
    />
  );
});
