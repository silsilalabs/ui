import { forwardRef, type ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  Tab as AriaTab,
  TabList as AriaTabList,
  TabPanel as AriaTabPanel,
  Tabs as AriaTabs,
} from 'react-aria-components';
import { Icon } from '../foundations/Icon.js';
import { cx } from '../lib/variants.js';
import { Badge } from './Badge.js';

export interface TabItem {
  readonly id: string;
  readonly label: ReactNode;
  readonly icon?: LucideIcon;
  readonly badge?: string | number;
  readonly disabled?: boolean;
  readonly content: ReactNode;
}

export interface TabsProps {
  /** Tabs in order, each with its label and panel content. */
  readonly items: readonly TabItem[];
  /** id of the selected tab, when you control the selection. */
  readonly selectedKey?: string;
  /** id of the tab selected at first, when Tabs keeps its own state. Defaults to the first enabled tab. */
  readonly defaultSelectedKey?: string;
  /** Called with the id of the newly selected tab. */
  readonly onSelectionChange?: (key: string) => void;
  /** Accessible name for the tab list. */
  readonly 'aria-label'?: string;
  /** Extra class on the outer element. */
  readonly className?: string;
}

export const Tabs = forwardRef<HTMLDivElement, TabsProps>(function Tabs(
  { items, selectedKey, defaultSelectedKey, onSelectionChange, 'aria-label': ariaLabel, className },
  ref,
) {
  return (
    <AriaTabs
      ref={ref}
      className={cx('sl-tabs', className)}
      {...(selectedKey !== undefined ? { selectedKey } : {})}
      {...(defaultSelectedKey !== undefined ? { defaultSelectedKey } : {})}
      {...(onSelectionChange !== undefined
        ? { onSelectionChange: (k) => onSelectionChange(String(k)) }
        : {})}
    >
      <AriaTabList
        className="sl-tabs__list"
        {...(ariaLabel !== undefined ? { 'aria-label': ariaLabel } : {})}
      >
        {items.map((item) => (
          <AriaTab
            key={item.id}
            id={item.id}
            isDisabled={item.disabled ?? false}
            className="sl-tabs__tab"
          >
            {item.icon && <Icon icon={item.icon} size="sm" />}
            <span>{item.label}</span>
            {item.badge !== undefined && <Badge tone="primary">{item.badge}</Badge>}
          </AriaTab>
        ))}
      </AriaTabList>
      {items.map((item) => (
        <AriaTabPanel key={item.id} id={item.id} className="sl-tabs__panel">
          {item.content}
        </AriaTabPanel>
      ))}
    </AriaTabs>
  );
});

Tabs.displayName = 'Tabs';
