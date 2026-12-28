import { forwardRef, type HTMLAttributes } from 'react';
import { variants, type VariantProps } from '../lib/variants.js';

const inlineVariants = variants({
  base: 'sl-inline',
  variants: {
    /** Space between children, on the spacing scale. Defaults to `3`. */
    gap: {
      '0': 'sl-gap-0',
      '1': 'sl-gap-1',
      '2': 'sl-gap-2',
      '3': 'sl-gap-3',
      '4': 'sl-gap-4',
      '5': 'sl-gap-5',
      '6': 'sl-gap-6',
      '7': 'sl-gap-7',
      '8': 'sl-gap-8',
    },
    /** How children line up vertically (`align-items`). Defaults to `center`. */
    align: {
      start: 'sl-align-start',
      center: 'sl-align-center',
      end: 'sl-align-end',
      stretch: 'sl-align-stretch',
      baseline: 'sl-align-baseline',
    },
    /** How children spread along the row (`justify-content`). Defaults to `start`. */
    justify: {
      start: 'sl-justify-start',
      center: 'sl-justify-center',
      end: 'sl-justify-end',
      between: 'sl-justify-between',
    },
    /** Lets children wrap onto more lines. Defaults to `true`. */
    wrap: {
      true: 'sl-inline--wrap',
      false: 'sl-inline--nowrap',
    },
  },
  defaultVariants: {
    gap: '3',
    align: 'center',
    justify: 'start',
    wrap: true,
  },
});

export type InlineElement = 'div' | 'span' | 'section' | 'header' | 'footer' | 'nav' | 'ul' | 'ol';

export interface InlineProps
  extends HTMLAttributes<HTMLElement>, VariantProps<typeof inlineVariants> {
  /** The HTML element to render. */
  readonly as?: InlineElement;
}

export const Inline = forwardRef<HTMLElement, InlineProps>(function Inline(
  { as = 'div', gap, align, justify, wrap, className, ...rest },
  ref,
) {
  const Component = as as 'div';
  return (
    <Component
      ref={ref as React.Ref<HTMLDivElement>}
      className={inlineVariants({
        ...(gap !== undefined ? { gap } : {}),
        ...(align !== undefined ? { align } : {}),
        ...(justify !== undefined ? { justify } : {}),
        ...(wrap !== undefined ? { wrap } : {}),
        ...(className !== undefined ? { className } : {}),
      })}
      {...rest}
    />
  );
});

Inline.displayName = 'Inline';
