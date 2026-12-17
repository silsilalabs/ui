import { forwardRef, type HTMLAttributes } from 'react';
import { variants, type VariantProps } from '../lib/variants.js';

const buttonGroupVariants = variants({
  base: 'sl-button-group',
  variants: {
    orientation: {
      horizontal: '',
      vertical: 'sl-button-group--vertical',
    },
    attached: {
      true: 'sl-button-group--attached',
      false: '',
    },
  },
  defaultVariants: {
    orientation: 'horizontal',
    attached: false,
  },
});

export interface ButtonGroupProps
  extends HTMLAttributes<HTMLDivElement>, VariantProps<typeof buttonGroupVariants> {}

export const ButtonGroup = forwardRef<HTMLDivElement, ButtonGroupProps>(function ButtonGroup(
  { orientation, attached, className, ...rest },
  ref,
) {
  return (
    <div
      ref={ref}
      role="group"
      className={buttonGroupVariants({
        ...(orientation !== undefined ? { orientation } : {}),
        ...(attached !== undefined ? { attached } : {}),
        ...(className !== undefined ? { className } : {}),
      })}
      {...rest}
    />
  );
});

ButtonGroup.displayName = 'ButtonGroup';
