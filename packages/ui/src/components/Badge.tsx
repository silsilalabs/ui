import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Icon } from '../foundations/Icon.js';
import { variants, type VariantProps } from '../lib/variants.js';

const badgeVariants = variants({
  base: 'sl-badge',
  variants: {
    tone: {
      neutral: 'sl-badge--neutral',
      primary: 'sl-badge--primary',
      success: 'sl-badge--success',
      warning: 'sl-badge--warning',
      danger: 'sl-badge--danger',
      info: 'sl-badge--info',
    },
    variant: {
      soft: '',
      solid: 'sl-badge--solid',
      outline: 'sl-badge--outline',
    },
    size: {
      sm: '',
      md: 'sl-badge--md',
    },
  },
  defaultVariants: {
    tone: 'neutral',
    variant: 'soft',
    size: 'sm',
  },
});

export interface BadgeProps
  extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {
  /** Small icon before the text. */
  readonly icon?: LucideIcon;
  /** Short text, such as a status. */
  readonly children: ReactNode;
}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(function Badge(
  { tone, variant, size, icon, className, children, ...rest },
  ref,
) {
  return (
    <span
      ref={ref}
      className={badgeVariants({
        ...(tone !== undefined ? { tone } : {}),
        ...(variant !== undefined ? { variant } : {}),
        ...(size !== undefined ? { size } : {}),
        ...(className !== undefined ? { className } : {}),
      })}
      {...rest}
    >
      {icon && <Icon icon={icon} size="xs" />}
      {children}
    </span>
  );
});

Badge.displayName = 'Badge';
