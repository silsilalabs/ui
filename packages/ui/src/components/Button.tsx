import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Icon } from '../foundations/Icon.js';
import { variants, type VariantProps } from '../lib/variants.js';
import { Spinner } from './Spinner.js';

/** Class builder shared by Button and ButtonLink. */
export const buttonVariants = variants({
  base: 'sl-button',
  variants: {
    variant: {
      primary: 'sl-button--primary',
      secondary: 'sl-button--secondary',
      ghost: 'sl-button--ghost',
      text: 'sl-button--text',
      danger: 'sl-button--danger',
    },
    size: {
      sm: 'sl-button--sm',
      md: 'sl-button--md',
      lg: 'sl-button--lg',
    },
    fullWidth: {
      true: 'sl-button--full',
      false: '',
    },
    iconOnly: {
      true: 'sl-button--icon-only',
      false: '',
    },
    loading: {
      true: 'sl-button--loading',
      false: '',
    },
  },
  defaultVariants: {
    variant: 'ghost',
    size: 'md',
    fullWidth: false,
    iconOnly: false,
    loading: false,
  },
});

export interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  readonly leadingIcon?: LucideIcon;
  readonly trailingIcon?: LucideIcon;
  /** Mirrors the leading icon in right-to-left layouts, for arrows that point back. */
  readonly flipLeadingIconInRtl?: boolean;
  /** Mirrors the trailing icon in right-to-left layouts, for arrows that point forward. */
  readonly flipTrailingIconInRtl?: boolean;
  readonly children?: ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    type = 'button',
    variant,
    size = 'md',
    fullWidth,
    iconOnly,
    loading = false,
    disabled = false,
    leadingIcon,
    trailingIcon,
    flipLeadingIconInRtl = false,
    flipTrailingIconInRtl = false,
    className,
    children,
    ...rest
  },
  ref,
) {
  const iconSize = size === 'sm' ? 'sm' : size === 'lg' ? 'md' : 'sm';
  const isDisabled = disabled || loading;

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={buttonVariants({
        ...(variant !== undefined ? { variant } : {}),
        size,
        ...(fullWidth !== undefined ? { fullWidth } : {}),
        ...(iconOnly !== undefined ? { iconOnly } : {}),
        loading,
        ...(className !== undefined ? { className } : {}),
      })}
      {...rest}
    >
      {loading ? (
        <Spinner size={iconSize === 'sm' ? 'xs' : 'sm'} decorative />
      ) : (
        leadingIcon && <Icon icon={leadingIcon} size={iconSize} flipInRtl={flipLeadingIconInRtl} />
      )}
      {children}
      {!loading && trailingIcon && (
        <Icon icon={trailingIcon} size={iconSize} flipInRtl={flipTrailingIconInRtl} />
      )}
    </button>
  );
});

Button.displayName = 'Button';
