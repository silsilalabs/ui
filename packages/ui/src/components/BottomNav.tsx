import { forwardRef, type HTMLAttributes } from 'react';
import { Icon } from '../foundations/Icon.js';
import { useMessages } from '../foundations/MessagesContext.js';
import { cx } from '../lib/variants.js';
import { Badge } from './Badge.js';
import type { NavItem } from './Sidebar.js';

export interface BottomNavProps extends HTMLAttributes<HTMLElement> {
  readonly items: readonly NavItem[];
  /** Render statically inside containers (e.g. Storybook previews) instead of position: fixed. */
  readonly fixed?: boolean;
  readonly 'aria-label'?: string;
}

export const BottomNav = forwardRef<HTMLElement, BottomNavProps>(function BottomNav(
  { items, fixed = true, 'aria-label': ariaLabel, className, ...rest },
  ref,
) {
  const { t } = useMessages();

  return (
    <nav
      ref={ref}
      aria-label={ariaLabel ?? t('nav.bottom')}
      className={cx('sl-bottom-nav', !fixed && 'sl-bottom-nav--static', className)}
      {...rest}
    >
      <ul className="sl-bottom-nav__list">
        {items.map((item) => {
          const inner = (
            <>
              <span className="sl-bottom-nav__pill" aria-hidden="true">
                <Icon icon={item.icon} size="sm" />
              </span>
              <span>{item.label}</span>
              {item.badge !== undefined && (
                <span className="sl-bottom-nav__badge">
                  <Badge tone="danger" variant="solid">
                    {item.badge}
                  </Badge>
                </span>
              )}
            </>
          );

          return (
            <li key={item.id}>
              {item.href ? (
                <a
                  href={item.href}
                  aria-current={item.active ? 'page' : undefined}
                  className="sl-bottom-nav__item"
                  onClick={item.onClick}
                >
                  {inner}
                </a>
              ) : (
                <button
                  type="button"
                  aria-current={item.active ? 'page' : undefined}
                  className="sl-bottom-nav__item"
                  onClick={item.onClick}
                >
                  {inner}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
});

BottomNav.displayName = 'BottomNav';
