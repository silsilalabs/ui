import { forwardRef, type HTMLAttributes } from 'react';
import { variants, type VariantProps } from '../lib/variants.js';

const headingVariants = variants({
  base: 'sl-heading',
  variants: {
    /** Visual size. Defaults by level: 1 is `display`, 2 `title`, 3 `section`, 4 to 6 `body`. */
    size: {
      'display-xl': 'sl-heading--display-xl',
      'display-lg': 'sl-heading--display-lg',
      display: 'sl-heading--display',
      title: 'sl-heading--title',
      section: 'sl-heading--section',
      body: 'sl-heading--body',
    },
    /** Colour role. Defaults to `default`. */
    tone: {
      default: 'sl-tone-default',
      muted: 'sl-tone-muted',
      primary: 'sl-tone-primary',
      inherit: 'sl-tone-inherit',
    },
    /** Text alignment, with `start` and `end` following the text direction. */
    align: {
      start: 'sl-text-align-start',
      center: 'sl-text-align-center',
      end: 'sl-text-align-end',
    },
    /** Uses tabular figures, so digits line up. */
    tabular: {
      true: 'sl-tabular',
      false: '',
    },
  },
  defaultVariants: {
    tone: 'default',
    tabular: false,
  },
});

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
/**
 * `display-lg` (48/56) and `display-xl` (64/72) are for marketing pages and
 * hero sections. On phones they step down one size so long words still fit.
 */
export type HeadingSize = 'display-xl' | 'display-lg' | 'display' | 'title' | 'section' | 'body';

const defaultSizeForLevel: Readonly<Record<HeadingLevel, HeadingSize>> = {
  1: 'display',
  2: 'title',
  3: 'section',
  4: 'body',
  5: 'body',
  6: 'body',
};

export interface HeadingProps
  extends HTMLAttributes<HTMLHeadingElement>, VariantProps<typeof headingVariants> {
  /** Heading level, 1 to 6, which picks the `h1` to `h6` element. */
  readonly level?: HeadingLevel;
}

export const Heading = forwardRef<HTMLHeadingElement, HeadingProps>(function Heading(
  { level = 2, size, tone, align, tabular, className, ...rest },
  ref,
) {
  const Tag = `h${level}` as 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  const resolvedSize = size ?? defaultSizeForLevel[level];

  return (
    <Tag
      ref={ref}
      className={headingVariants({
        size: resolvedSize,
        ...(tone !== undefined ? { tone } : {}),
        ...(align !== undefined ? { align } : {}),
        ...(tabular !== undefined ? { tabular } : {}),
        ...(className !== undefined ? { className } : {}),
      })}
      {...rest}
    />
  );
});

Heading.displayName = 'Heading';
