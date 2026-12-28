import {
  forwardRef,
  type AnchorHTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import type { LucideIcon } from 'lucide-react';
import { ExternalLink } from 'lucide-react';
import { Icon } from '../foundations/Icon.js';
import { useMessages } from '../foundations/MessagesContext.js';
import { type VariantProps } from '../lib/variants.js';
import { buttonVariants } from './Button.js';

export interface ButtonLinkProps
  extends
    AnchorHTMLAttributes<HTMLAnchorElement>,
    Omit<VariantProps<typeof buttonVariants>, 'loading'> {
  /** Destination. Required unless the link is disabled. */
  readonly href?: string;
  /** Icon shown before the label. */
  readonly leadingIcon?: LucideIcon;
  /** Icon shown after the label. */
  readonly trailingIcon?: LucideIcon;
  /** Mirrors the leading icon in right-to-left layouts, for arrows that point back. */
  readonly flipLeadingIconInRtl?: boolean;
  /** Mirrors the trailing icon in right-to-left layouts, for arrows that point forward. */
  readonly flipTrailingIconInRtl?: boolean;
  /** Opens in a new tab with rel="noopener noreferrer", an external-link icon and a hidden hint. */
  readonly external?: boolean;
  /**
   * Renders a link that cannot be followed: no href, aria-disabled="true", removed
   * from the tab order, and clicks are ignored.
   */
  readonly disabled?: boolean;
  /** Link text. */
  readonly children?: ReactNode;
}

/**
 * A real <a> that looks like a Button. Use it for navigation ("Open Sifr",
 * "View all") so screen readers announce a link and middle-click/open-in-new-tab
 * work; use Button for actions.
 */
export const ButtonLink = forwardRef<HTMLAnchorElement, ButtonLinkProps>(function ButtonLink(
  {
    href,
    variant,
    size = 'md',
    fullWidth,
    iconOnly,
    leadingIcon,
    trailingIcon,
    flipLeadingIconInRtl = false,
    flipTrailingIconInRtl = false,
    external = false,
    disabled = false,
    target,
    rel,
    className,
    children,
    onClick,
    onKeyDown,
    ...rest
  },
  ref,
) {
  const { t } = useMessages();
  const iconSize = size === 'lg' ? 'md' : 'sm';

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (disabled) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLAnchorElement>) => {
    // Links activate on Enter only; Space scrolls. Match native <a> behaviour.
    if (disabled && event.key === 'Enter') event.preventDefault();
    onKeyDown?.(event);
  };

  const linkTarget = external ? (target ?? '_blank') : target;
  const linkRel = external ? (rel ?? 'noopener noreferrer') : rel;

  return (
    <a
      ref={ref}
      {...(!disabled && href !== undefined ? { href } : {})}
      {...(disabled ? { role: 'link', 'aria-disabled': true, tabIndex: -1 } : {})}
      {...(linkTarget !== undefined ? { target: linkTarget } : {})}
      {...(linkRel !== undefined ? { rel: linkRel } : {})}
      className={buttonVariants({
        ...(variant !== undefined ? { variant } : {}),
        size,
        ...(fullWidth !== undefined ? { fullWidth } : {}),
        ...(iconOnly !== undefined ? { iconOnly } : {}),
        ...(className !== undefined ? { className } : {}),
      })}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      {...rest}
    >
      {leadingIcon && <Icon icon={leadingIcon} size={iconSize} flipInRtl={flipLeadingIconInRtl} />}
      {children}
      {trailingIcon && (
        <Icon icon={trailingIcon} size={iconSize} flipInRtl={flipTrailingIconInRtl} />
      )}
      {external && (
        <>
          <Icon icon={ExternalLink} size="xs" flipInRtl />
          <span className="sl-visually-hidden"> {t('a11y.opensInNewTab')}</span>
        </>
      )}
    </a>
  );
});

ButtonLink.displayName = 'ButtonLink';
