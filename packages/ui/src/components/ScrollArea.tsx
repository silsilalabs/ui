import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../lib/variants.js';

export interface ScrollAreaProps extends HTMLAttributes<HTMLDivElement> {
  /** Which way it scrolls. Defaults to `vertical`. */
  readonly orientation?: 'vertical' | 'horizontal' | 'both';
  /** Maximum height (vertical) or width (horizontal), as any CSS length. */
  readonly maxSize?: string;
  /**
   * Required so keyboard users can find and scroll the region, which takes focus.
   * Name what is inside, such as "Recent transactions".
   */
  readonly 'aria-label': string;
  readonly children: ReactNode;
}

/**
 * Scrollable region with slim themed scrollbars and edge shadows that show there is
 * more. It is focusable so it can be scrolled with the keyboard.
 */
export const ScrollArea = forwardRef<HTMLDivElement, ScrollAreaProps>(function ScrollArea(
  { orientation = 'vertical', maxSize, className, style, children, ...rest },
  ref,
) {
  const sizeStyle =
    maxSize === undefined
      ? undefined
      : orientation === 'horizontal'
        ? { maxInlineSize: maxSize }
        : { maxBlockSize: maxSize };
  return (
    <div
      ref={ref}
      role="region"
      tabIndex={0}
      className={cx('sl-scroll-area', `sl-scroll-area--${orientation}`, className)}
      style={{ ...sizeStyle, ...style }}
      {...rest}
    >
      {children}
    </div>
  );
});

ScrollArea.displayName = 'ScrollArea';
