import { forwardRef, type HTMLAttributes, type Ref } from 'react';
import { Icon } from '../foundations/Icon.js';
import { useMessages } from '../foundations/MessagesContext.js';
import { cx } from '../lib/variants.js';
import type { NavItem } from './Sidebar.js';

export interface BottomNavItem extends NavItem {
  /**
   * Marks the item as a disclosure for a sheet/menu (e.g. "More"). When set, the item
   * renders as a <button> with aria-expanded reflecting the open state.
   */
  readonly expanded?: boolean;
  /** id of the sheet/menu the item opens; rendered as aria-controls. */
  readonly controls?: string;
  /** What the item opens, rendered as aria-haspopup. Defaults to 'dialog' for disclosures. */
  readonly hasPopup?: 'dialog' | 'menu' | 'listbox' | true;
  /** Ref to the rendered button, e.g. to return focus to it when the sheet closes. */
  readonly triggerRef?: Ref<HTMLButtonElement>;
}

export interface BottomNavProps extends HTMLAttributes<HTMLElement> {
  /** Destinations, usually three to five. Each shows its icon and label. */
  readonly items: readonly BottomNavItem[];
  /** Render statically inside containers (e.g. Storybook previews) instead of position: fixed. */
  readonly fixed?: boolean;
  /** Name of the navigation landmark. Defaults to the "Bottom navigation" message. */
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
              <span className="sl-bottom-nav__pill">
                <Icon icon={item.icon} size="sm" aria-hidden="true" />
                {item.badge !== undefined && (
                  <span className="sl-bottom-nav__badge" aria-label={String(item.badge)}>
                    {item.badge}
                  </span>
                )}
              </span>
              <span>{item.label}</span>
            </>
          );

          const isDisclosure = item.expanded !== undefined || item.controls !== undefined;

          return (
            <li key={item.id}>
              {isDisclosure ? (
                <button
                  ref={item.triggerRef}
                  type="button"
                  aria-expanded={item.expanded ?? false}
                  aria-controls={item.expanded && item.controls ? item.controls : undefined}
                  aria-haspopup={item.hasPopup ?? 'dialog'}
                  className="sl-bottom-nav__item"
                  data-expanded={item.expanded || undefined}
                  onClick={item.onClick}
                >
                  {inner}
                </button>
              ) : item.href ? (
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
