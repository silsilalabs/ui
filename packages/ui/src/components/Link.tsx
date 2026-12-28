import { forwardRef, type AnchorHTMLAttributes, type ReactNode } from 'react';
import { ExternalLink } from 'lucide-react';
import { Icon } from '../foundations/Icon.js';
import { variants, type VariantProps } from '../lib/variants.js';

const linkVariants = variants({
  base: 'sl-link',
  variants: {
    tone: {
      primary: '',
      default: 'sl-link--default',
      muted: 'sl-link--muted',
    },
    underline: {
      hover: 'sl-link--underline-hover',
      always: 'sl-link--underline-always',
      none: '',
    },
  },
  defaultVariants: {
    tone: 'primary',
    underline: 'hover',
  },
});

export interface LinkProps
  extends AnchorHTMLAttributes<HTMLAnchorElement>, VariantProps<typeof linkVariants> {
  /** Opens in a new tab with `rel="noopener noreferrer"` and adds an external-link icon. */
  readonly external?: boolean;
  /** Link text. */
  readonly children: ReactNode;
}

export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link(
  { tone, underline, external = false, target, rel, className, children, ...rest },
  ref,
) {
  return (
    <a
      ref={ref}
      target={external ? (target ?? '_blank') : target}
      rel={external ? (rel ?? 'noopener noreferrer') : rel}
      className={linkVariants({
        ...(tone !== undefined ? { tone } : {}),
        ...(underline !== undefined ? { underline } : {}),
        ...(className !== undefined ? { className } : {}),
      })}
      {...rest}
    >
      {children}
      {external && <Icon icon={ExternalLink} size="xs" flipInRtl />}
    </a>
  );
});

Link.displayName = 'Link';
