import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { useMessages } from '../foundations/MessagesContext.js';
import { cx } from '../lib/variants.js';
import { BottomNav, type BottomNavItem } from './BottomNav.js';
import { Sidebar, type SidebarGroup } from './Sidebar.js';
import { TopBar, type TopBarProps } from './TopBar.js';

export interface AppShellProps extends HTMLAttributes<HTMLDivElement> {
  /** Logo or app name at the top of the desktop sidebar. */
  readonly brand?: ReactNode;
  /** Navigation groups for the desktop sidebar. */
  readonly sidebarGroups: readonly SidebarGroup[];
  /** Content pinned to the bottom of the sidebar, hidden while it is collapsed. */
  readonly sidebarFooter?: ReactNode;
  /** Shows the sidebar as icons only. Defaults to `false`. */
  readonly sidebarCollapsed?: boolean;
  /** Called by the sidebar's collapse button; the button only shows when this is set. */
  readonly onToggleSidebar?: () => void;
  /** Bottom navigation destinations for phone/tablet (<1024px). Defaults to first 5 items from sidebarGroups. */
  readonly bottomNavItems?: readonly BottomNavItem[];
  /** Props for a TopBar above the main content. Leave it out for no top bar. */
  readonly topBar?: TopBarProps;
  /** Content above the top bar, such as an OfflineBanner. */
  readonly banner?: ReactNode;
  /** id of the `<main>` element that the skip link jumps to. Defaults to `sl-main-content`. */
  readonly mainId?: string;
  /** The page content, rendered inside `<main>`. */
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
