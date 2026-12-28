import { forwardRef, type HTMLAttributes } from 'react';
import { variants, type VariantProps } from '../lib/variants.js';

const textVariants = variants({
  base: 'sl-text',
  variants: {
    /** Type size: `body` (16/24), `label` (14/20) or `caption` (12/16). Defaults to `body`. */
    variant: {
      body: 'sl-text--body',
      label: 'sl-text--label',
      caption: 'sl-text--caption',
    },
    /** Colour role. Defaults to `default`. */
    tone: {
      default: 'sl-tone-default',
      muted: 'sl-tone-muted',
      primary: 'sl-tone-primary',
      success: 'sl-tone-success',
      warning: 'sl-tone-warning',
      danger: 'sl-tone-danger',
      info: 'sl-tone-info',
      inherit: 'sl-tone-inherit',
    },
    /** Font weight. Defaults to `regular`. */
    weight: {
      regular: 'sl-weight-regular',
      medium: 'sl-weight-medium',
      semibold: 'sl-weight-semibold',
      bold: 'sl-weight-bold',
    },
    /** Text alignment, with `start` and `end` following the text direction. */
    align: {
      start: 'sl-text-align-start',
      center: 'sl-text-align-center',
      end: 'sl-text-align-end',
    },
    /** Uses the monospace font. */
    mono: {
      true: 'sl-text--mono',
      false: '',
    },
    /** Uses tabular figures, so digits line up in columns. */
    tabular: {
      true: 'sl-tabular',
      false: '',
    },
    /** Keeps the text on one line and cuts it with an ellipsis. */
    truncate: {
      true: 'sl-truncate',
      false: '',
    },
  },
  defaultVariants: {
    variant: 'body',
    tone: 'default',
    weight: 'regular',
    mono: false,
    tabular: false,
    truncate: false,
  },
});

export type TextElement =
  'p' | 'span' | 'div' | 'label' | 'strong' | 'em' | 'small' | 'code' | 'dt' | 'dd';

export interface TextProps extends HTMLAttributes<HTMLElement>, VariantProps<typeof textVariants> {
  /** The HTML element to render. */
  readonly as?: TextElement;
}

export const Text = forwardRef<HTMLElement, TextProps>(function Text(
  { as = 'p', variant, tone, weight, align, mono, tabular, truncate, className, ...rest },
  ref,
) {
  const Component = as as 'p';
  return (
    <Component
      ref={ref as React.Ref<HTMLParagraphElement>}
      className={textVariants({
        ...(variant !== undefined ? { variant } : {}),
        ...(tone !== undefined ? { tone } : {}),
        ...(weight !== undefined ? { weight } : {}),
        ...(align !== undefined ? { align } : {}),
        ...(mono !== undefined ? { mono } : {}),
        ...(tabular !== undefined ? { tabular } : {}),
        ...(truncate !== undefined ? { truncate } : {}),
        ...(className !== undefined ? { className } : {}),
      })}
      {...rest}
    />
  );
});

Text.displayName = 'Text';
