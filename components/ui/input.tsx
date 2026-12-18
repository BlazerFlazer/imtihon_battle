import { forwardRef, type InputHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

// A plain box: 2px outline, 4px corners. Hover darkens the outline, focus adds the ring 2px out,
// an error turns the outline fuchsia.
const fieldClasses = [
  'w-full rounded-field border-2 border-input bg-background px-4 text-base text-foreground',
  'placeholder:text-ink-soft',
  'transition-[border-color] duration-150 ease-out outline-none',
  'hover:border-border-strong',
  'focus-visible:border-border-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
  'aria-invalid:border-error-ink',
  'disabled:cursor-not-allowed disabled:opacity-40',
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
      className={cn(fieldClasses, 'min-h-24 resize-y py-3 leading-6', className)}
      {...props}
    />
  );
});
