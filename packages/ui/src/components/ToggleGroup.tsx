import { forwardRef, type ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  ToggleButton as AriaToggleButton,
  ToggleButtonGroup as AriaToggleButtonGroup,
  type Key,
} from 'react-aria-components';
import { Icon } from '../foundations/Icon.js';
import { cx } from '../lib/variants.js';

export interface ToggleGroupItem {
  readonly id: string;
  readonly label: ReactNode;
  readonly icon?: LucideIcon;
  /** Hide the text and show only the icon; `label` must then be a string. */
  readonly iconOnly?: boolean;
  readonly disabled?: boolean;
}

export interface ToggleGroupProps {
  readonly items: readonly ToggleGroupItem[];
  /** `single` keeps at most one pressed (like text alignment); `multiple` any number (bold, italic). */
  readonly selectionMode?: 'single' | 'multiple';
  readonly value?: readonly string[];
  readonly defaultValue?: readonly string[];
  readonly onChange?: (value: string[]) => void;
  /** In `single` mode, stop the pressed button from being turned off. */
  readonly disallowEmptySelection?: boolean;
  readonly size?: 'sm' | 'md';
  readonly disabled?: boolean;
  readonly 'aria-label': string;
  readonly className?: string;
}

/**
 * Row of toggle buttons that stay pressed, for view options and formatting. For
 * switching between views of the same content use `SegmentedControl` or `Tabs`.
 */
export const ToggleGroup = forwardRef<HTMLDivElement, ToggleGroupProps>(function ToggleGroup(
  {
    items,
    selectionMode = 'single',
    value,
    defaultValue,
    onChange,
    disallowEmptySelection,
    size = 'md',
    disabled,
    'aria-label': ariaLabel,
    className,
  },
  ref,
) {
  return (
    <AriaToggleButtonGroup
      ref={ref}
      aria-label={ariaLabel}
      selectionMode={selectionMode}
      className={cx('sl-toggle-group', `sl-toggle-group--${size}`, className)}
      {...(value !== undefined ? { selectedKeys: new Set<Key>(value) } : {})}
      {...(defaultValue !== undefined ? { defaultSelectedKeys: new Set<Key>(defaultValue) } : {})}
      {...(onChange !== undefined
        ? { onSelectionChange: (keys: Set<Key>) => onChange(Array.from(keys, String)) }
        : {})}
      {...(disallowEmptySelection !== undefined ? { disallowEmptySelection } : {})}
      {...(disabled !== undefined ? { isDisabled: disabled } : {})}
    >
      {items.map((item) => (
        <AriaToggleButton
          key={item.id}
          id={item.id}
          className={cx('sl-toggle-group__item', item.iconOnly && 'sl-toggle-group__item--icon')}
          {...(item.disabled !== undefined ? { isDisabled: item.disabled } : {})}
          {...(item.iconOnly && typeof item.label === 'string' ? { 'aria-label': item.label } : {})}
        >
          {item.icon && <Icon icon={item.icon} size="sm" />}
          {!item.iconOnly && <span>{item.label}</span>}
        </AriaToggleButton>
      ))}
    </AriaToggleButtonGroup>
  );
});

ToggleGroup.displayName = 'ToggleGroup';
