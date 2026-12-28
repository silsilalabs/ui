import { forwardRef, type HTMLAttributes } from 'react';
import { variants, type VariantProps } from '../lib/variants.js';

const visuallyHiddenVariants = variants({
  base: 'sl-visually-hidden',
  variants: {
    /** Shows the content again while it, or something inside it, has focus, as for a skip link. */
    focusable: {
      true: 'sl-visually-hidden--focusable',
      false: '',
    },
  },
  defaultVariants: {
    focusable: false,
  },
});

export interface VisuallyHiddenProps
  extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof visuallyHiddenVariants> {
  /** The HTML element to render. */
  readonly as?: 'span' | 'div';
}

export const VisuallyHidden = forwardRef<HTMLElement, VisuallyHiddenProps>(function VisuallyHidden(
  { as = 'span', focusable, className, ...rest },
  ref,
) {
  const Component = as as 'span';
  return (
    <Component
      ref={ref as React.Ref<HTMLSpanElement>}
      className={visuallyHiddenVariants({
        ...(focusable !== undefined ? { focusable } : {}),
        ...(className !== undefined ? { className } : {}),
      })}
      {...rest}
    />
  );
});

VisuallyHidden.displayName = 'VisuallyHidden';
