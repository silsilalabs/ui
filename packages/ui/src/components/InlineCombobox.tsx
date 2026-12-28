import { forwardRef, type ReactNode } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import {
  Button as AriaButton,
  ComboBox as AriaComboBox,
  Input as AriaInput,
  ListBox as AriaListBox,
  ListBoxItem as AriaListBoxItem,
  type ComboBoxProps as AriaComboBoxProps,
} from 'react-aria-components';
import { Icon } from '../foundations/Icon.js';
import { useMessages } from '../foundations/MessagesContext.js';
import { TopLayerPopover } from '../lib/TopLayerPopover.js';
import { cx } from '../lib/variants.js';
import type { SelectOption } from './Select.js';

/** Native and react-aria props passed to the combobox element, such as `id`, `data-*` and events. */
type InlineComboboxPassThrough = Omit<
  AriaComboBoxProps<SelectOption & { id: string }>,
  | 'children'
  | 'items'
  | 'defaultItems'
  | 'selectedKey'
  | 'defaultSelectedKey'
  | 'onSelectionChange'
  | 'value'
  | 'defaultValue'
  | 'onChange'
  | 'isDisabled'
  | 'menuTrigger'
  | 'aria-label'
  | 'className'
  | 'selectionMode'
> & { readonly [dataAttribute: `data-${string}`]: string | number | boolean | undefined };

export interface InlineComboboxProps extends InlineComboboxPassThrough {
  /** Required: a table cell has no visible label, so name it, e.g. "Category for Carrefour". */
  readonly 'aria-label': string;
  /** Options to filter and choose from. */
  readonly options: readonly SelectOption[];
  /** Value of the current option (controlled), or `null` for none. */
  readonly value?: string | null;
  /** Value of the option shown at first (uncontrolled). */
  readonly defaultValue?: string;
  /** Called when a different option is picked. Typing alone never commits. */
  readonly onChange?: (value: string) => void;
  /** Text shown when nothing is picked. Defaults to the "Select an option" message. */
  readonly placeholder?: string;
  /** Stops editing. */
  readonly disabled?: boolean;
  /** Optional content before the text, such as a colour dot or an icon. */
  readonly leading?: ReactNode;
  /** Extra class for the root element. */
  readonly className?: string;
}

/**
 * Compact combobox that edits one value in place, for example a transaction's
 * category inside a Table cell. It reads as plain text until hovered or focused,
 * filters as you type, and commits only when an option is picked.
 */
export const InlineCombobox = forwardRef<HTMLDivElement, InlineComboboxProps>(
  function InlineCombobox(
    {
      'aria-label': ariaLabel,
      options,
      value,
      defaultValue,
      onChange,
      placeholder,
      disabled = false,
      leading,
      className,
      ...rest
    },
    ref,
  ) {
    const { t } = useMessages();
    return (
      <AriaComboBox
        {...rest}
        ref={ref}
        aria-label={ariaLabel}
        isDisabled={disabled}
        menuTrigger="focus"
        defaultItems={options.map((opt) => ({ ...opt, id: opt.value }))}
        onSelectionChange={(key) => {
          if (key !== null && String(key) !== value) onChange?.(String(key));
        }}
        className={cx('sl-inline-combobox', className)}
        {...(value !== undefined ? { selectedKey: value } : {})}
        {...(defaultValue !== undefined ? { defaultSelectedKey: defaultValue } : {})}
      >
        <div className="sl-inline-combobox__control">
          {leading !== undefined && <span className="sl-inline-combobox__leading">{leading}</span>}
          <AriaInput
            className="sl-inline-combobox__input"
            placeholder={placeholder ?? t('input.selectPlaceholder')}
          />
          <AriaButton className="sl-inline-combobox__button" aria-label={ariaLabel}>
            <Icon icon={ChevronDown} size="xs" />
          </AriaButton>
        </div>
        <TopLayerPopover className="sl-listbox-popover" offset={4} placement="bottom start">
          <AriaListBox
            className="sl-listbox"
            renderEmptyState={() => (
              <div className="sl-listbox-empty">{t('empty.noResults.title')}</div>
            )}
          >
            {(item: SelectOption & { id: string }) => (
              <AriaListBoxItem
                id={item.id}
                textValue={item.label}
                isDisabled={item.disabled ?? false}
                className="sl-listbox-option"
              >
                {({ isSelected }) => (
                  <>
                    <span className="sl-listbox-option__text">
                      <span>{item.label}</span>
                      {item.description && (
                        <span className="sl-listbox-option__desc">{item.description}</span>
                      )}
                    </span>
                    {isSelected && <Icon icon={Check} size="sm" tone="primary" />}
                  </>
                )}
              </AriaListBoxItem>
            )}
          </AriaListBox>
        </TopLayerPopover>
      </AriaComboBox>
    );
  },
);

InlineCombobox.displayName = 'InlineCombobox';
