import { forwardRef, type ButtonHTMLAttributes } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Icon } from '../foundations/Icon.js';
import { Button, type ButtonProps } from './Button.js';

export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children'> {
  /** Lucide icon to show. */
  readonly icon: LucideIcon;
  /** Accessible name — required because IconButton has no visible text label. */
  readonly label: string;
  /** Visual style, as on Button. Defaults to `ghost`. */
  readonly variant?: ButtonProps['variant'];
  /** Button size. Defaults to `md`. */
  readonly size?: ButtonProps['size'];
  /** Shows a spinner in place of the icon and disables the button. */
  readonly loading?: boolean;
  /** Mirrors the icon in right-to-left layouts, for icons that point a direction. */
  readonly flipInRtl?: boolean;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { icon, label, variant = 'ghost', size = 'md', loading = false, flipInRtl = false, ...rest },
  ref,
) {
  const iconSize = size === 'lg' ? 'md' : 'sm';

  return (
    <Button
      ref={ref}
      variant={variant}
      size={size}
      iconOnly
      loading={loading}
      aria-label={label}
      title={rest.title ?? label}
      {...rest}
    >
      {!loading && <Icon icon={icon} size={iconSize} flipInRtl={flipInRtl} />}
    </Button>
  );
});

IconButton.displayName = 'IconButton';
