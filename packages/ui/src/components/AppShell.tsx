import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { useMessages } from '../foundations/MessagesContext.js';
import { cx } from '../lib/variants.js';
import { BottomNav, type BottomNavItem } from './BottomNav.js';
import { Sidebar, type SidebarGroup } from './Sidebar.js';
import { TopBar, type TopBarProps } from './TopBar.js';

export interface AppShellProps extends HTMLAttributes<HTMLDivElement> {
  readonly brand?: ReactNode;
  readonly sidebarGroups: readonly SidebarGroup[];
  readonly sidebarFooter?: ReactNode;
  readonly sidebarCollapsed?: boolean;
  readonly onToggleSidebar?: () => void;
  /** Bottom navigation destinations for phone/tablet (<1024px). Defaults to first 5 items from sidebarGroups. */
  readonly bottomNavItems?: readonly BottomNavItem[];
  readonly topBar?: TopBarProps;
  readonly banner?: ReactNode;
  readonly mainId?: string;
  readonly children: ReactNode;
}

export const AppShell = forwardRef<HTMLDivElement, AppShellProps>(function AppShell(
  {
    brand,
    sidebarGroups,
    sidebarFooter,
    sidebarCollapsed = false,
    onToggleSidebar,
    bottomNavItems,
    topBar,
    banner,
    mainId = 'sl-main-content',
    className,
    children,
    ...rest
  },
  ref,
) {
  const { t } = useMessages();
  const resolvedBottomItems = bottomNavItems ?? sidebarGroups.flatMap((g) => g.items).slice(0, 5);

  return (
    <div ref={ref} className={cx('sl-shell', className)} {...rest}>
      {/* The link itself carries the hidden-until-focused classes (no wrapper), so
          assistive tech and axe recognise it as a skip link outside any landmark. */}
      <a href={`#${mainId}`} className="sl-visually-hidden sl-visually-hidden--focusable">
        {t('nav.skipToContent')}
      </a>

      <div className="sl-shell__sidebar-slot">
        <Sidebar
          brand={brand}
          groups={sidebarGroups}
          footer={sidebarFooter}
          collapsed={sidebarCollapsed}
          {...(onToggleSidebar !== undefined ? { onToggleCollapse: onToggleSidebar } : {})}
        />
      </div>

      <div className="sl-shell__body">
        {banner}
        {topBar && <TopBar {...topBar} />}
        <main id={mainId} tabIndex={-1} className="sl-shell__main">
          {children}
        </main>
      </div>

      <div className="sl-shell__bottom-slot">
        <BottomNav items={resolvedBottomItems} />
      </div>
    </div>
  );
});

AppShell.displayName = 'AppShell';
