'use client';

import { useTranslations } from 'next-intl';
import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import { forwardRef, type ButtonHTMLAttributes, type MouseEvent, type ReactNode } from 'react';
import { type ImpactStyle, useHaptics } from '@/lib/haptics/context';
import { cn } from '@/lib/utils';
import { Spinner } from './spinner';

/*
 * Buttons feel like stickers or keys: a 2px ink outline and a hard, blur-free shadow of the same
 * ink. Hover lifts the face 2px (shadow 6px); pressing sinks it onto the desk (translate 4px,
 * shadow 0). Fills always carry grain (`fill-grain`), never a smooth gradient.
 * Effects use `not-disabled:` so they also work when rendered as a link via asChild.
 */
const press = [
  'border-2 border-edge shadow-[0_4px_0_var(--edge)]',
  'not-disabled:hover:-translate-y-0.5 not-disabled:hover:shadow-[0_6px_0_var(--edge)]',
  'not-disabled:active:translate-y-1 not-disabled:active:shadow-[0_0_0_var(--edge)] not-disabled:active:duration-75',
];

const buttonVariants = cva(
  [
    'group/button relative isolate inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 font-bold whitespace-nowrap select-none',
    'rounded-button outline-none',
    'transition-[translate,box-shadow,background-color,background-size,border-color,color,opacity] duration-150 ease-out',
    'focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-ring focus-visible:outline-solid',
    'data-disabled:cursor-not-allowed data-disabled:opacity-50 data-disabled:shadow-none data-disabled:saturate-[.35]',
    'data-loading:cursor-wait',
    '[&_svg]:pointer-events-none [&_svg]:shrink-0',
  ],
  {
    variants: {
      variant: {
        primary: [
          ...press,
          'fill-grain text-primary-foreground [--fill:linear-gradient(160deg,var(--primary-2),var(--primary)_70%)]',
        ],
        secondary: [
          ...press,
          'fill-grain text-ink [--fill:linear-gradient(var(--paper-2),var(--paper-2))]',
          'not-disabled:hover:[--fill:linear-gradient(color-mix(in_oklab,var(--paper-2),var(--ink)_6%),color-mix(in_oklab,var(--paper-2),var(--ink)_6%))]',
        ],
        // Same sticker on fresh paper; kept for existing call sites.
        outline: [...press, 'bg-paper text-ink not-disabled:hover:bg-paper-2'],
        marker: [
          ...press,
          'fill-grain text-[#1c2340] [--fill:linear-gradient(var(--marker),var(--marker))]',
        ],
        // No surface: a handwritten underline draws itself in on hover.
        ghost: [
          'border-2 border-transparent bg-transparent text-foreground',
          'bg-hand-underline bg-[length:0%_8px] bg-[position:0.75rem_calc(100%-6px)] bg-no-repeat',
          'not-disabled:hover:bg-[length:calc(100%-1.5rem)_8px] not-disabled:active:translate-y-px',
        ],
        destructive: [
          ...press,
          'fill-grain text-error-foreground [--fill:linear-gradient(var(--error-strong),var(--error-strong))]',
        ],
        success: [
          ...press,
          'fill-grain text-success-foreground [--fill:linear-gradient(var(--success),var(--success))]',
        ],
        pro: [
          ...press,
          'overflow-hidden fill-grain text-pro-foreground [--fill:var(--iridescent)]',
          // A light sweeps across every few seconds. Clipped by overflow-hidden; the shadow stays.
          "after:pointer-events-none after:absolute after:inset-y-0 after:left-0 after:w-1/3 after:animate-shine after:bg-linear-to-r after:from-transparent after:via-white/70 after:to-transparent after:content-[''] motion-reduce:after:hidden",
        ],
      },
      size: {
        // sm is 40px tall; the invisible ::before pad grows its hit area to 44px.
        sm: "h-10 px-4 text-sm before:absolute before:inset-x-0 before:-inset-y-0.5 before:content-[''] [&_svg]:size-4",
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
    loadingLabel,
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

  const t = useTranslations('common');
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
          <span className="sr-only">{loadingLabel ?? t('loading')}</span>
        </span>
      ) : null}
    </button>
  );
});

export { buttonVariants };
