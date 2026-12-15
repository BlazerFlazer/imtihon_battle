'use client';

import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import { forwardRef, type ButtonHTMLAttributes, type MouseEvent, type ReactNode } from 'react';
import { type ImpactStyle, useHaptics } from '@/lib/haptics/context';
import { cn } from '@/lib/utils';
import { Spinner } from './spinner';

/*
 * The button sits on a solid bottom "edge" (a hard box-shadow of --btn-edge).
 * Hover lifts it 1px and deepens the glow; pressing sinks the face onto the edge
 * (translate by the edge height + scale 0.97) so the edge disappears, as in Duolingo.
 * Effects use `not-disabled:` so they also work when rendered as a link via asChild.
 */
const buttonVariants = cva(
  [
    'group/button relative isolate inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 overflow-visible font-bold whitespace-nowrap select-none',
    'rounded-button outline-none',
    '[--btn-edge-h:4px] [--btn-glow-hover:var(--elev-flat)] [--btn-glow:var(--elev-flat)]',
    'shadow-[0_var(--btn-edge-h)_0_0_var(--btn-edge),var(--btn-glow)]',
    'transition-[translate,scale,box-shadow,background-color,border-color,color,filter,opacity] duration-150 ease-out',
    'not-disabled:hover:-translate-y-px not-disabled:hover:shadow-[0_var(--btn-edge-h)_0_0_var(--btn-edge),var(--btn-glow-hover)]',
    'not-disabled:active:translate-y-(--btn-edge-h) not-disabled:active:scale-[0.97] not-disabled:active:shadow-[0_0_0_0_var(--btn-edge),var(--btn-glow)] not-disabled:active:duration-75',
    'focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
    'data-disabled:cursor-not-allowed data-disabled:opacity-45 data-disabled:shadow-[0_var(--btn-edge-h)_0_0_var(--btn-edge)] data-disabled:saturate-50',
    'data-loading:cursor-wait',
    '[&_svg]:pointer-events-none [&_svg]:shrink-0',
  ],
  {
    variants: {
      variant: {
        primary: [
          'bg-gradient-primary text-primary-foreground',
          '[--btn-edge:var(--color-primary-edge)] [--btn-glow-hover:var(--elev-primary-hover)] [--btn-glow:var(--elev-primary)]',
          'not-disabled:hover:brightness-105',
        ],
        secondary: [
          'bg-primary-soft text-primary-ink',
          '[--btn-edge:var(--color-primary-soft-edge)]',
          'not-disabled:hover:bg-[color-mix(in_oklab,var(--primary-soft),var(--primary)_8%)]',
        ],
        outline: [
          'border-2 border-border-strong bg-card text-foreground',
          '[--btn-edge:var(--color-border-strong)] [--btn-glow-hover:var(--elev-sm)]',
          'not-disabled:hover:bg-muted',
        ],
        ghost: [
          'bg-transparent text-foreground [--btn-edge-h:0px] [--btn-edge:transparent]',
          'not-disabled:hover:translate-y-0 not-disabled:hover:bg-muted',
        ],
        destructive: [
          'bg-error-strong text-error-foreground',
          '[--btn-edge:var(--color-error-edge)] [--btn-glow-hover:0_12px_28px_-12px_rgb(217_54_60/0.6)]',
          'not-disabled:hover:brightness-105',
        ],
        success: [
          'bg-success text-success-foreground',
          '[--btn-edge:var(--color-success-edge)] [--btn-glow-hover:0_12px_28px_-12px_rgb(22_199_132/0.6)]',
          'not-disabled:hover:brightness-105',
        ],
        pro: [
          'overflow-hidden bg-gradient-pro text-pro-foreground',
          '[--btn-edge:var(--color-pro-edge)] [--btn-glow-hover:var(--elev-pro-hover)] [--btn-glow:var(--elev-pro)]',
          'not-disabled:hover:brightness-105',
          // Shine sweep. Clipped by overflow-hidden; the edge stays visible because it is a box-shadow.
          "after:pointer-events-none after:absolute after:inset-y-0 after:left-0 after:w-1/3 after:animate-shine after:bg-linear-to-r after:from-transparent after:via-white/55 after:to-transparent after:content-[''] motion-reduce:after:hidden",
        ],
      },
      size: {
        // sm is 40px tall; the invisible ::before pad grows its hit area to 44px.
        sm: "h-10 px-4 text-sm [--btn-edge-h:3px] before:absolute before:inset-x-0 before:-inset-y-0.5 before:content-[''] [&_svg]:size-4",
        md: 'h-12 px-5 text-base [&_svg]:size-5',
        lg: 'h-14 px-6 text-base [&_svg]:size-5',
        xl: 'h-16 px-8 text-lg [&_svg]:size-6',
        icon: 'size-12 [&_svg]:size-5',
      },
      fullWidth: {
        true: 'w-full',
        false: '',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
      fullWidth: false,
    },
  },
);

type ButtonVariantProps = VariantProps<typeof buttonVariants>;
export type ButtonVariant = NonNullable<ButtonVariantProps['variant']>;
export type ButtonSize = NonNullable<ButtonVariantProps['size']>;

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, ButtonVariantProps {
  /** Render the child element (e.g. a Next.js Link) with button styling. */
  asChild?: boolean;
  loading?: boolean;
  /** Screen-reader text announced while loading. */
  loadingLabel?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  /** Haptic impact on press inside the Telegram Mini App. Pass false to opt out. */
  haptic?: ImpactStyle | false;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    className,
    variant,
    size,
    fullWidth,
    asChild = false,
    loading = false,
    loadingLabel = 'Yuklanmoqda…',
    leftIcon,
    rightIcon,
    haptic = 'light',
    disabled,
    type,
    onClick,
    children,
    ...props
  },
  ref,
) {
  const haptics = useHaptics();
  const isDisabled = Boolean(disabled) || loading;

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (isDisabled) return;
    if (haptic) haptics.impact(haptic);
    onClick?.(event);
  };

  const classes = cn(buttonVariants({ variant, size, fullWidth }), className);

  if (asChild) {
    return (
      <Slot.Root ref={ref} className={classes} onClick={handleClick} {...props}>
        {leftIcon}
        <Slot.Slottable>{children}</Slot.Slottable>
        {rightIcon}
      </Slot.Root>
    );
  }

  return (
    <button
      ref={ref}
      type={type ?? 'button'}
      className={classes}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      data-loading={loading ? '' : undefined}
      data-disabled={disabled && !loading ? '' : undefined}
      onClick={handleClick}
      {...props}
    >
      {/* Content stays in the layout while loading so the width never jumps. */}
      <span
        className={cn(
          'inline-flex items-center justify-center gap-[inherit]',
          loading && 'invisible',
        )}
      >
        {leftIcon}
        {children}
        {rightIcon}
      </span>
      {loading ? (
        <span className="absolute inset-0 grid place-items-center">
          <Spinner />
          <span className="sr-only">{loadingLabel}</span>
        </span>
      ) : null}
    </button>
  );
});

export { buttonVariants };
