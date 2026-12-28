import { forwardRef, type CSSProperties, type HTMLAttributes } from 'react';
import { variants, type VariantProps } from '../lib/variants.js';

const gridVariants = variants({
  base: 'sl-grid',
  variants: {
    /** A fixed number of columns, or `auto-fit` to fit as many as `minItemWidth` allows. Defaults to `auto-fit`. */
    columns: {
      '1': 'sl-grid--cols-1',
      '2': 'sl-grid--cols-2',
      '3': 'sl-grid--cols-3',
      '4': 'sl-grid--cols-4',
      'auto-fit': 'sl-grid--cols-auto-fit',
    },
    /** Space between cells, on the spacing scale. Defaults to `4`. */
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
    /** How items line up inside their row (`align-items`). Defaults to `stretch`. */
    align: {
      start: 'sl-align-start',
      center: 'sl-align-center',
      end: 'sl-align-end',
      stretch: 'sl-align-stretch',
    },
  },
  defaultVariants: {
    columns: 'auto-fit',
    gap: '4',
    align: 'stretch',
  },
});

export type GridElement = 'div' | 'section' | 'ul' | 'ol';

export interface GridProps extends HTMLAttributes<HTMLElement>, VariantProps<typeof gridVariants> {
  /** The HTML element to render. */
  readonly as?: GridElement;
  /** Minimum column width when columns="auto-fit" (e.g. "14rem" or "220px"). */
  readonly minItemWidth?: string;
}

export const Grid = forwardRef<HTMLElement, GridProps>(function Grid(
  { as = 'div', columns, gap, align, minItemWidth, style, className, ...rest },
  ref,
) {
  const Component = as as 'div';
  const mergedStyle: CSSProperties | undefined =
    minItemWidth !== undefined
      ? ({ ...style, '--sl-grid-min': minItemWidth } as CSSProperties)
      : style;

  return (
    <Component
      ref={ref as React.Ref<HTMLDivElement>}
      style={mergedStyle}
      className={gridVariants({
        ...(columns !== undefined ? { columns } : {}),
        ...(gap !== undefined ? { gap } : {}),
        ...(align !== undefined ? { align } : {}),
        ...(className !== undefined ? { className } : {}),
      })}
      {...rest}
    />
  );
});

Grid.displayName = 'Grid';
