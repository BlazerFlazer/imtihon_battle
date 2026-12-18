import { useId, type ReactElement, cloneElement } from 'react';
import { cn } from '@/lib/utils';
import { ErrorShake } from '@/components/motion/error-shake';
import { Label } from './label';

interface FieldProps {
  label: string;
  hint?: string;
  error?: string;
  className?: string;
  /** Bump it to shake the field again when the same error repeats. */
  shakeKey?: number;
  /** A single Input / Textarea; id and aria wiring are injected. */
  children: ReactElement<{ id?: string; 'aria-describedby'?: string; 'aria-invalid'?: boolean }>;
}

export function Field({ label, hint, error, shakeKey, className, children }: FieldProps) {
  const id = useId();
  const messageId = `${id}-message`;
  const message = error ?? hint;

  return (
    <div className={cn('flex flex-col gap-2', className)}>
      <Label htmlFor={id}>{label}</Label>
      {/* A wrong value shakes "no", dying out, and the message rises out of a blur below. */}
      <ErrorShake error={error} shakeKey={shakeKey}>
        {cloneElement(children, {
          id,
          'aria-describedby': message ? messageId : undefined,
          'aria-invalid': error ? true : undefined,
        })}
      </ErrorShake>
      {message ? (
        <p
          key={error ? `error:${error}` : 'hint'}
          id={messageId}
          className={cn(
            'text-sm',
            error ? 'animate-error-in font-medium text-error-ink' : 'text-muted-foreground',
          )}
          role={error ? 'alert' : undefined}
        >
          {message}
        </p>
      ) : null}
    </div>
  );
}
