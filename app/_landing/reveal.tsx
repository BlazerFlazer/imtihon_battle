'use client';

import {
  useEffect,
  useRef,
  type ComponentPropsWithoutRef,
  type ElementType,
  type ReactNode,
} from 'react';

/**
 * Holds the `animate-place` / `animate-draw` animations inside it until it scrolls into view,
 * so sheets are "laid on the desk" and pen strokes drawn when the reader gets there.
 *
 * With `live`, it also keeps watching and marks itself `data-live` only while on screen: endless
 * background animations (the thermal drift) repaint every frame, so they pause off screen.
 */
export function Reveal({
  as: Tag = 'div',
  live = false,
  className,
  children,
  ...rest
}: {
  as?: ElementType;
  live?: boolean;
  className?: string;
  children: ReactNode;
} & Omit<ComponentPropsWithoutRef<'div'>, 'children' | 'className'>) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (live) element.toggleAttribute('data-live', entry.isIntersecting);
        if (!entry.isIntersecting) return;
        element.setAttribute('data-shown', '');
        if (!live) observer.disconnect();
      },
      { rootMargin: '0px 0px -12% 0px' },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [live]);
  return (
    <Tag
      ref={ref}
      data-reveal=""
      data-live-watch={live ? '' : undefined}
      className={className}
      {...rest}
    >
      {children}
    </Tag>
  );
}
