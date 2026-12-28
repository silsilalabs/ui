import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { variants, type VariantProps } from '../lib/variants.js';

const dividerVariants = variants({
  base: 'sl-divider',
  variants: {
    /** `horizontal` renders an `hr` across the width; `vertical` draws a line between inline items. */
    orientation: {
      horizontal: 'sl-divider--horizontal',
      vertical: 'sl-divider--vertical',
    },
    /** Margin on both sides of the line, on the spacing scale. Defaults to `0`. */
    spacing: {
      '0': 'sl-divider--space-0',
      '2': 'sl-divider--space-2',
      '3': 'sl-divider--space-3',
      '4': 'sl-divider--space-4',
      '5': 'sl-divider--space-5',
      '6': 'sl-divider--space-6',
    },
    labeled: {
      true: 'sl-divider--labeled',
      false: '',
    },
  },
  defaultVariants: {
    orientation: 'horizontal',
    spacing: '0',
    labeled: false,
  },
});

export interface DividerProps
  extends
    Omit<HTMLAttributes<HTMLElement>, 'children'>,
    Omit<VariantProps<typeof dividerVariants>, 'labeled'> {
  /** Text in the middle of a horizontal divider, such as "or". Ignored when vertical. */
  readonly label?: ReactNode;
}

export const Divider = forwardRef<HTMLElement, DividerProps>(function Divider(
  { orientation = 'horizontal', spacing, label, className, ...rest },
  ref,
) {
  const hasLabel = label !== undefined && label !== null && orientation === 'horizontal';

  if (hasLabel) {
    return (
      <div
        ref={ref as React.Ref<HTMLDivElement>}
        role="separator"
        aria-orientation="horizontal"
        className={dividerVariants({
          orientation: 'horizontal',
          labeled: true,
          ...(spacing !== undefined ? { spacing } : {}),
          ...(className !== undefined ? { className } : {}),
        })}
        {...rest}
      >
        <span>{label}</span>
      </div>
    );
  }

  return (
    <hr
      ref={ref as React.Ref<HTMLHRElement>}
      aria-orientation={orientation}
      className={dividerVariants({
        orientation,
        labeled: false,
        ...(spacing !== undefined ? { spacing } : {}),
        ...(className !== undefined ? { className } : {}),
      })}
      {...rest}
    />
  );
});

Divider.displayName = 'Divider';
