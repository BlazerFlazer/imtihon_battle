import { forwardRef, type InputHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

const fieldClasses = [
  'w-full rounded-field border-2 border-input bg-card px-4 text-base text-foreground',
  'placeholder:text-muted-foreground/80',
  'transition-[border-color,box-shadow] duration-150 ease-out outline-none',
  'hover:border-border-strong',
  'focus-visible:border-primary focus-visible:shadow-[0_0_0_4px_color-mix(in_oklab,var(--primary)_18%,transparent)]',
  'aria-invalid:border-error aria-invalid:focus-visible:shadow-[0_0_0_4px_color-mix(in_oklab,var(--error)_20%,transparent)]',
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
      className={cn(fieldClasses, 'min-h-24 resize-y py-3', className)}
      {...props}
    />
  );
});
