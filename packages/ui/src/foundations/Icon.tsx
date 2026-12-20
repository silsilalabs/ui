import { forwardRef, type HTMLAttributes } from 'react';
import type { LucideIcon } from 'lucide-react';
import { variants, type VariantProps } from '../lib/variants.js';

const iconVariants = variants({
  base: 'sl-icon',
  variants: {
    size: {
      xs: 'sl-icon--xs',
      sm: 'sl-icon--sm',
      md: 'sl-icon--md',
      lg: 'sl-icon--lg',
      xl: 'sl-icon--xl',
    },
    tone: {
      inherit: 'sl-tone-inherit',
      default: 'sl-tone-default',
      muted: 'sl-tone-muted',
      primary: 'sl-tone-primary',
      success: 'sl-tone-success',
      warning: 'sl-tone-warning',
      danger: 'sl-tone-danger',
      info: 'sl-tone-info',
    },
    flipInRtl: {
      true: 'sl-icon--flip-rtl',
      false: '',
    },
  },
  defaultVariants: {
    size: 'md',
    tone: 'inherit',
    flipInRtl: false,
  },
});

const strokeForSize: Readonly<Record<'xs' | 'sm' | 'md' | 'lg' | 'xl', number>> = {
  xs: 2,
  sm: 1.9,
  md: 1.75,
  lg: 1.75,
  xl: 1.5,
};

export interface IconProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'>, VariantProps<typeof iconVariants> {
  readonly icon: LucideIcon;
  readonly strokeWidth?: number;
  /** Accessible label for standalone meaningful icons; omit for decorative icons. */
  readonly label?: string;
}

export const Icon = forwardRef<HTMLSpanElement, IconProps>(function Icon(
  { icon: LucideComponent, size = 'md', strokeWidth, tone, flipInRtl, label, className, ...rest },
  ref,
) {
  const isDecorative = !label;

  return (
    <span
      ref={ref}
      role={isDecorative ? undefined : 'img'}
      aria-label={label}
      aria-hidden={isDecorative ? true : undefined}
      className={iconVariants({
        size,
        ...(tone !== undefined ? { tone } : {}),
        ...(flipInRtl !== undefined ? { flipInRtl } : {}),
        ...(className !== undefined ? { className } : {}),
      })}
      {...rest}
    >
      <LucideComponent
        aria-hidden="true"
        focusable="false"
        strokeWidth={strokeWidth ?? strokeForSize[size]}
      />
    </span>
  );
});

Icon.displayName = 'Icon';
