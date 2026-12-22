'use client';

import { useTranslations } from 'next-intl';
import { cva, type VariantProps } from 'class-variance-authority';
import { mergeRefs, useMagnetic } from '@/components/motion/use-magnetic';
import { Slot } from 'radix-ui';
import {
  forwardRef,
  useMemo,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { type ImpactStyle, useHaptics } from '@/lib/haptics/context';
import { cn } from '@/lib/utils';
import { Spinner } from './spinner';

/*
 * Rectangles, 4px corners, capitals in the display face. No shadows, glow or gradients.
 *   primary     lime fill, ink text; on white it carries a 2px ink outline (lime alone is 1.2:1).
 *   secondary   no fill, a 2px outline in the text colour.
 *   ghost       a text button: an underline that gets thicker on hover.
 *   destructive fuchsia fill; success deep green (lime on dark screens).
 * States: hover darkens the fill by 8 %, press scales to 0.98, focus shows a 2px ring 2px out,
 * loading keeps the width and puts a spinner inside, disabled fades.
 * Effects use `not-disabled:` so they also work when rendered as a link via asChild.
 */
const buttonVariants = cva(
  [
    'group/button relative isolate inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap select-none',
    'rounded-button font-display font-extrabold tracking-[0.01em] uppercase outline-none',
    'transition-[background-color,border-color,color,text-decoration-thickness,scale] duration-150 ease-out',
    'not-disabled:active:scale-[0.98] not-disabled:active:duration-75',
    // In the Mini App a press squashes deeper and springs back past its size.
    'tma:duration-300 tma:ease-[cubic-bezier(0.34,1.56,0.64,1)] tma:not-disabled:active:scale-95',
    'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:outline-solid',
    'data-disabled:cursor-not-allowed data-disabled:opacity-40',
    'data-loading:cursor-wait',
    '[&_svg]:pointer-events-none [&_svg]:shrink-0',
  ],
  {
    variants: {
      variant: {
        primary: [
          'border-2 border-primary-border bg-primary text-primary-foreground',
          'not-disabled:hover:bg-primary-hover',
        ],
        secondary: [
          'border-2 border-border-strong bg-transparent text-foreground',
          'not-disabled:hover:bg-[color-mix(in_oklab,currentColor_8%,transparent)]',
        ],
        ghost: [
          'border-2 border-transparent bg-transparent px-2 text-foreground',
          'underline decoration-1 underline-offset-[0.25em] not-disabled:hover:decoration-[3px]',
        ],
        destructive: [
          'border-2 border-error-strong bg-error-strong text-error-foreground',
          'not-disabled:hover:bg-[color-mix(in_oklab,var(--error-strong),#000_8%)]',
        ],
        success: [
          'border-2 border-success bg-success text-success-foreground',
          'not-disabled:hover:bg-[color-mix(in_oklab,var(--success),#000_8%)]',
        ],
        // Former names, drawn with the new variants until their screens are redrawn.
        outline: [
          'border-2 border-border-strong bg-transparent text-foreground',
          'not-disabled:hover:bg-[color-mix(in_oklab,currentColor_8%,transparent)]',
        ],
        marker: [
          'border-2 border-primary-border bg-primary text-primary-foreground',
          'not-disabled:hover:bg-primary-hover',
        ],
        pro: [
          'border-2 border-primary-border bg-primary text-primary-foreground',
          'not-disabled:hover:bg-primary-hover',
        ],
      },
      size: {
        // sm is 40px tall; the invisible ::before pad grows its hit area to 44px.
        sm: "h-10 px-4 text-sm before:absolute before:inset-x-0 before:-inset-y-0.5 before:content-[''] [&_svg]:size-4",
        md: 'h-12 px-6 text-base [&_svg]:size-5',
        lg: 'h-12 px-8 text-lg [&_svg]:size-5',
        // The projector screen and the landing hero only.
        xl: 'h-16 px-8 text-xl [&_svg]:size-6',
        icon: 'size-12 px-0 [&_svg]:size-5',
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
  /** Leans 2–3px towards a nearby cursor on desktop. Only for a screen's main action. */
  magnetic?: boolean;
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
    magnetic = false,
    disabled,
    type,
    onClick,
    children,
    ...props
  },
  ref,
) {
  const haptics = useHaptics();
  const magnet = useMagnetic<HTMLButtonElement>(magnetic);
  const mergedRef = useMemo(() => mergeRefs(ref, magnet), [ref, magnet]);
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
      <Slot.Root ref={mergedRef} className={classes} onClick={handleClick} {...props}>
        {leftIcon}
        <Slot.Slottable>{children}</Slot.Slottable>
        {rightIcon}
      </Slot.Root>
    );
  }

  return (
    <button
      ref={mergedRef}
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
