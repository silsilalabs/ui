import { forwardRef, type HTMLAttributes } from 'react';
import { variants, type VariantProps } from '../lib/variants.js';

const textVariants = variants({
  base: 'sl-text',
  variants: {
    variant: {
      body: 'sl-text--body',
      label: 'sl-text--label',
      caption: 'sl-text--caption',
    },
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
    weight: {
      regular: 'sl-weight-regular',
      medium: 'sl-weight-medium',
      semibold: 'sl-weight-semibold',
      bold: 'sl-weight-bold',
    },
    align: {
      start: 'sl-text-align-start',
      center: 'sl-text-align-center',
      end: 'sl-text-align-end',
    },
    mono: {
      true: 'sl-text--mono',
      false: '',
    },
    tabular: {
      true: 'sl-tabular',
      false: '',
    },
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
