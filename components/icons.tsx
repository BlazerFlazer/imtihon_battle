import { forwardRef, type ComponentType } from 'react';
import type { Icon as PhosphorIcon, IconProps } from '@phosphor-icons/react';
import { ArrowLeftIcon } from '@phosphor-icons/react/dist/ssr/ArrowLeft';
import { ArrowRightIcon } from '@phosphor-icons/react/dist/ssr/ArrowRight';
import { ArrowUpRightIcon } from '@phosphor-icons/react/dist/ssr/ArrowUpRight';
import { CaretDownIcon } from '@phosphor-icons/react/dist/ssr/CaretDown';
import { CheckIcon } from '@phosphor-icons/react/dist/ssr/Check';
import { CopyIcon } from '@phosphor-icons/react/dist/ssr/Copy';
import { MinusIcon } from '@phosphor-icons/react/dist/ssr/Minus';
import { PaperPlaneTiltIcon } from '@phosphor-icons/react/dist/ssr/PaperPlaneTilt';
import { PlusIcon } from '@phosphor-icons/react/dist/ssr/Plus';
import { TrashIcon } from '@phosphor-icons/react/dist/ssr/Trash';
import { WarningIcon } from '@phosphor-icons/react/dist/ssr/Warning';
import { XIcon } from '@phosphor-icons/react/dist/ssr/X';

/*
 * The one icon set of the product: Phosphor at the bold weight (a 2px-like stroke). Few icons:
 * where a word does the job, use the word. No sparkles, and an arrow only on links that lead to
 * another page. Import icons from here, never from the package, so the weight stays the same.
 * These work in server and client components alike (the SSR build has no context).
 */
function bold(Icon: PhosphorIcon, name: string): ComponentType<IconProps> {
  const Bold = forwardRef<SVGSVGElement, IconProps>(function Bold(props, ref) {
    return <Icon ref={ref} weight="bold" aria-hidden="true" {...props} />;
  });
  Bold.displayName = name;
  return Bold;
}

export type { IconProps };

export const ArrowLeft = bold(ArrowLeftIcon, 'ArrowLeft');
export const ArrowRight = bold(ArrowRightIcon, 'ArrowRight');
export const ArrowUpRight = bold(ArrowUpRightIcon, 'ArrowUpRight');
export const CaretDown = bold(CaretDownIcon, 'CaretDown');
export const Check = bold(CheckIcon, 'Check');
export const Copy = bold(CopyIcon, 'Copy');
export const Minus = bold(MinusIcon, 'Minus');
export const PaperPlane = bold(PaperPlaneTiltIcon, 'PaperPlane');
export const Plus = bold(PlusIcon, 'Plus');
export const Trash = bold(TrashIcon, 'Trash');
export const Warning = bold(WarningIcon, 'Warning');
export const X = bold(XIcon, 'X');
