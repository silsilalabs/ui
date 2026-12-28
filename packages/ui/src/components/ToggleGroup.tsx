import { forwardRef, type ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  ToggleButton as AriaToggleButton,
  ToggleButtonGroup as AriaToggleButtonGroup,
  type Key,
  type ToggleButtonGroupProps as AriaToggleButtonGroupProps,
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

/** Native and react-aria props passed to the group element, such as `id`, `data-*` and events. */
type ToggleGroupPassThrough = Omit<
  AriaToggleButtonGroupProps,
  | 'children'
  | 'selectionMode'
  | 'selectedKeys'
  | 'defaultSelectedKeys'
  | 'onSelectionChange'
  | 'disallowEmptySelection'
  | 'isDisabled'
  | 'aria-label'
  | 'className'
> & { readonly [dataAttribute: `data-${string}`]: string | number | boolean | undefined };

export interface ToggleGroupProps extends ToggleGroupPassThrough {
  /** Id of the group element. */
  readonly id?: string;
  /** Buttons to show, in order. */
  readonly items: readonly ToggleGroupItem[];
  /** `single` keeps at most one pressed (like text alignment); `multiple` any number (bold, italic). */
  readonly selectionMode?: 'single' | 'multiple';
  /** Ids of the pressed buttons (controlled). */
  readonly value?: readonly string[];
  /** Ids of the buttons pressed at first (uncontrolled). */
  readonly defaultValue?: readonly string[];
  /** Called with the ids of every pressed button after a change. */
  readonly onChange?: (value: string[]) => void;
  /** In `single` mode, stop the pressed button from being turned off. */
  readonly disallowEmptySelection?: boolean;
  /** `sm` has less padding and smaller text. Defaults to `md`. */
  readonly size?: 'sm' | 'md';
  /** Disables every button in the group. */
  readonly disabled?: boolean;
  /** Accessible name for the group, such as "View". */
  readonly 'aria-label': string;
  /** Extra class for the group element. */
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
    ...rest
  },
  ref,
) {
  return (
    <AriaToggleButtonGroup
      {...rest}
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
