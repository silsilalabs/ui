import { forwardRef, type HTMLAttributes } from 'react';
import { variants, type VariantProps } from '../lib/variants.js';

export type SpaceScale = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8';

const stackVariants = variants({
  base: 'sl-stack',
  variants: {
    /** Space between children, on the spacing scale. Defaults to `4`. */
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
    /** Padding on every side, on the spacing scale. No padding when unset. */
    padding: {
      '0': 'sl-pad-0',
      '1': 'sl-pad-1',
      '2': 'sl-pad-2',
      '3': 'sl-pad-3',
      '4': 'sl-pad-4',
      '5': 'sl-pad-5',
      '6': 'sl-pad-6',
      '7': 'sl-pad-7',
      '8': 'sl-pad-8',
    },
    /** How children line up across the stack (`align-items`). Defaults to `stretch`. */
    align: {
      start: 'sl-align-start',
      center: 'sl-align-center',
      end: 'sl-align-end',
      stretch: 'sl-align-stretch',
    },
    /** How children spread along the stack (`justify-content`). Defaults to `start`. */
    justify: {
      start: 'sl-justify-start',
      center: 'sl-justify-center',
      end: 'sl-justify-end',
      between: 'sl-justify-between',
    },
  },
  defaultVariants: {
    gap: '4',
    align: 'stretch',
    justify: 'start',
  },
});

export type StackElement =
  'div' | 'section' | 'article' | 'main' | 'aside' | 'nav' | 'header' | 'footer' | 'ul' | 'ol';

export interface StackProps
  extends HTMLAttributes<HTMLElement>, VariantProps<typeof stackVariants> {
  /** The HTML element to render. */
  readonly as?: StackElement;
}

export const Stack = forwardRef<HTMLElement, StackProps>(function Stack(
  { as = 'div', gap, padding, align, justify, className, ...rest },
  ref,
) {
  const Component = as as 'div';
  return (
    <Component
      ref={ref as React.Ref<HTMLDivElement>}
      className={stackVariants({
        ...(gap !== undefined ? { gap } : {}),
        ...(padding !== undefined ? { padding } : {}),
        ...(align !== undefined ? { align } : {}),
        ...(justify !== undefined ? { justify } : {}),
        ...(className !== undefined ? { className } : {}),
      })}
      {...rest}
    />
  );
});

Stack.displayName = 'Stack';
