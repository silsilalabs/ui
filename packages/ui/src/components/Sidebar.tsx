import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { PanelLeftClose, PanelLeftOpen, type LucideIcon } from 'lucide-react';
import { Icon } from '../foundations/Icon.js';
import { useMessages } from '../foundations/MessagesContext.js';
import { cx } from '../lib/variants.js';
import { Badge } from './Badge.js';
import { IconButton } from './IconButton.js';

export interface NavItem {
  readonly id: string;
  readonly label: string;
  readonly icon: LucideIcon;
  readonly href?: string;
  readonly active?: boolean;
  readonly badge?: string | number;
  readonly onClick?: () => void;
}

export interface SidebarGroup {
  readonly id: string;
  readonly label?: string;
  readonly items: readonly NavItem[];
}

export interface SidebarProps extends HTMLAttributes<HTMLElement> {
  readonly brand?: ReactNode;
  readonly groups: readonly SidebarGroup[];
  readonly footer?: ReactNode;
  readonly collapsed?: boolean;
  readonly onToggleCollapse?: () => void;
  readonly 'aria-label'?: string;
}

export const Sidebar = forwardRef<HTMLElement, SidebarProps>(function Sidebar(
  {
    brand,
    groups,
    footer,
    collapsed = false,
    onToggleCollapse,
    'aria-label': ariaLabel,
    className,
    ...rest
  },
  ref,
) {
  const { t } = useMessages();

  return (
    <aside
      ref={ref}
      className={cx('sl-sidebar', collapsed && 'sl-sidebar--collapsed', className)}
      {...rest}
    >
      {(brand !== undefined || onToggleCollapse !== undefined) && (
        <div className="sl-sidebar__header">
          {!collapsed && brand}
          {onToggleCollapse && (
            <IconButton
              icon={collapsed ? PanelLeftOpen : PanelLeftClose}
              label={t('nav.main')}
              variant="text"
              size="sm"
              flipInRtl
              onClick={onToggleCollapse}
            />
          )}
        </div>
      )}

      <nav aria-label={ariaLabel ?? t('nav.main')} className="sl-sidebar__nav">
        {groups.map((group) => (
          <div key={group.id}>
            {group.label && !collapsed && (
              <div className="sl-sidebar__group-label">{group.label}</div>
            )}
            <ul className="sl-sidebar__list">
              {group.items.map((item) => {
                const content = (
                  <>
                    <Icon icon={item.icon} size="sm" />
                    {!collapsed && <span className="sl-sidebar__item-label">{item.label}</span>}
                    {!collapsed && item.badge !== undefined && (
                      <Badge tone={item.active ? 'primary' : 'neutral'}>{item.badge}</Badge>
                    )}
                  </>
                );
                return (
                  <li key={item.id}>
                    {item.href ? (
                      <a
                        href={item.href}
                        aria-current={item.active ? 'page' : undefined}
                        title={collapsed ? item.label : undefined}
                        className="sl-sidebar__item"
                        onClick={item.onClick}
                      >
                        {content}
                      </a>
                    ) : (
                      <button
                        type="button"
                        aria-current={item.active ? 'page' : undefined}
                        title={collapsed ? item.label : undefined}
                        className="sl-sidebar__item"
                        onClick={item.onClick}
                      >
                        {content}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {footer !== undefined && !collapsed && <div className="sl-sidebar__footer">{footer}</div>}
    </aside>
  );
});

Sidebar.displayName = 'Sidebar';

export { Sidebar as Navbar };
