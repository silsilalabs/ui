import { forwardRef, type AnchorHTMLAttributes, type ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Icon } from '../foundations/Icon.js';
import { cx } from '../lib/variants.js';

export interface NavLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  /** Marks the link for the page being shown: sets `aria-current` and the active style. */
  readonly active?: boolean;
  /** Value for `aria-current` when active. Defaults to `"page"`. */
  readonly current?: 'page' | 'step' | 'location' | 'true';
  /** Icon before the label. */
  readonly icon?: LucideIcon;
  /** Link text. */
  readonly children: ReactNode;
}

/**
 * Header navigation link with an active state. Put several in a `<nav>` with an
 * `aria-label`. Pass your router's link as `href` handling, or wrap this in it.
 */
export const NavLink = forwardRef<HTMLAnchorElement, NavLinkProps>(function NavLink(
  { active = false, current = 'page', icon, className, children, ...rest },
  ref,
) {
  return (
    <a
      ref={ref}
      className={cx('sl-nav-link', active && 'sl-nav-link--active', className)}
      {...(active ? { 'aria-current': current } : {})}
      {...rest}
    >
      {icon && <Icon icon={icon} size="sm" />}
      <span className="sl-nav-link__label">{children}</span>
    </a>
  );
});

NavLink.displayName = 'NavLink';
