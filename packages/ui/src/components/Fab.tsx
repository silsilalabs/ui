import { forwardRef, type ButtonHTMLAttributes } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Icon } from '../foundations/Icon.js';
import { variants, type VariantProps } from '../lib/variants.js';

const fabVariants = variants({
  base: 'sl-fab',
  variants: {
    fixed: {
      true: 'sl-fab--fixed',
      false: '',
    },
    iconOnly: {
      true: 'sl-fab--icon-only',
      false: '',
    },
  },
  defaultVariants: {
    fixed: true,
    iconOnly: false,
  },
});

export interface FabProps
  extends
    Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'>,
    Omit<VariantProps<typeof fabVariants>, 'iconOnly'> {
  /** Lucide icon to show. */
  readonly icon: LucideIcon;
  /** Visible text for an extended FAB, or omit for an icon-only FAB (always supply ariaLabel). */
  readonly label?: string;
  /** Accessible name. Needed when there is no `label`; used instead of `label` when both are set. */
  readonly ariaLabel?: string;
}

export const Fab = forwardRef<HTMLButtonElement, FabProps>(function Fab(
  { type = 'button', icon, label, ariaLabel, fixed = true, className, ...rest },
  ref,
) {
  const iconOnly = !label;

  return (
    <button
      ref={ref}
      type={type}
      aria-label={ariaLabel ?? label}
      className={fabVariants({
        fixed,
        iconOnly,
        ...(className !== undefined ? { className } : {}),
      })}
      {...rest}
    >
      <Icon icon={icon} size="md" />
      {label && <span>{label}</span>}
    </button>
  );
});

Fab.displayName = 'Fab';
