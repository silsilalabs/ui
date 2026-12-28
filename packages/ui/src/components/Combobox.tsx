import { forwardRef, type ReactNode } from 'react';
import { AlertCircle, Check, ChevronDown } from 'lucide-react';
import {
  Button as AriaButton,
  ComboBox as AriaComboBox,
  Input as AriaInput,
  Label as AriaLabel,
  ListBox as AriaListBox,
  ListBoxItem as AriaListBoxItem,
  Text as AriaText,
} from 'react-aria-components';
import { Icon } from '../foundations/Icon.js';
import { useMessages } from '../foundations/MessagesContext.js';
import { VisuallyHidden } from '../foundations/VisuallyHidden.js';
import { cx } from '../lib/variants.js';
import type { SelectOption } from './Select.js';
import { TopLayerPopover } from '../lib/TopLayerPopover.js';

export interface ComboboxProps {
  /** Visible label above the input. Without one, `aria-label` or the placeholder names the field. */
  readonly label?: ReactNode;
  /** Help text under the field. Hidden while `error` is shown. */
  readonly hint?: ReactNode;
  /** Error message under the field. Marks the field invalid and is announced. */
  readonly error?: ReactNode;
  /** Marks the field as required and shows an asterisk after the label. */
  readonly required?: boolean;
  /** Stops typing and opening the list. */
  readonly disabled?: boolean;
  /** Text shown in the empty input. Defaults to the "Search…" message. */
  readonly placeholder?: string;
  /** Form field name, so the value is sent with a native form. */
  readonly name?: string;
  /** Options to filter and choose from. */
  readonly options: readonly SelectOption[];
  /** Value of the picked option (controlled), or `null` for none. */
  readonly value?: string | null;
  /** Value of the option picked at first (uncontrolled). */
  readonly defaultValue?: string;
  /** Text in the input (controlled). Pair it with `onInputChange`. */
  readonly inputValue?: string;
  /** Keep typed text that matches no option, instead of putting the picked option's label back. */
  readonly allowsCustomValue?: boolean;
  /** Called with the value of the picked option, or `null` when the choice is cleared. */
  readonly onChange?: (value: string | null) => void;
  /** Called with the input text as it changes. */
  readonly onInputChange?: (input: string) => void;
  /** Extra class for the field wrapper. */
  readonly className?: string;
  /** Accessible name when there is no `label`. Defaults to the placeholder. */
  readonly 'aria-label'?: string;
}

export const Combobox = forwardRef<HTMLDivElement, ComboboxProps>(function Combobox(
  {
    label,
    hint,
    error,
    required = false,
    disabled = false,
    placeholder,
    name,
    options,
    value,
    defaultValue,
    inputValue,
    allowsCustomValue = false,
    onChange,
    onInputChange,
    className,
    'aria-label': ariaLabel,
  },
  ref,
) {
  const { t } = useMessages();
  const effectivePlaceholder = placeholder ?? t('input.searchPlaceholder');

  return (
    <AriaComboBox
      ref={ref}
      isRequired={required}
      isDisabled={disabled}
      isInvalid={Boolean(error)}
      allowsCustomValue={allowsCustomValue}
      defaultItems={options.map((opt) => ({ ...opt, id: opt.value }))}
      onSelectionChange={(key) => onChange?.(key === null ? null : String(key))}
      className={cx('sl-field', className)}
      {...(name !== undefined ? { name } : {})}
      {...(!label ? { 'aria-label': ariaLabel ?? effectivePlaceholder } : {})}
      {...(value !== undefined ? { selectedKey: value } : {})}
      {...(defaultValue !== undefined ? { defaultSelectedKey: defaultValue } : {})}
      {...(inputValue !== undefined ? { inputValue } : {})}
      {...(onInputChange !== undefined ? { onInputChange } : {})}
    >
      {label !== undefined && (
        <AriaLabel className="sl-field__label-row">
          <span>{label}</span>
          {required && (
            <>
              <span className="sl-field__required" aria-hidden="true">
                *
              </span>
              <VisuallyHidden>{t('a11y.required')}</VisuallyHidden>
            </>
          )}
        </AriaLabel>
      )}
      <div
        className={cx(
          'sl-control',
          Boolean(error) && 'sl-control--invalid',
          disabled && 'sl-control--disabled',
        )}
      >
        <AriaInput placeholder={effectivePlaceholder} className="sl-control__input" />
        <AriaButton className="sl-control__action">
          <Icon icon={ChevronDown} size="sm" />
        </AriaButton>
      </div>
      <TopLayerPopover className="sl-listbox-popover" offset={6}>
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
      {error ? (
        <AriaText slot="errorMessage" elementType="p" role="alert" className="sl-field__error">
          <Icon icon={AlertCircle} size="xs" />
          <span>{error}</span>
        </AriaText>
      ) : (
        hint && (
          <AriaText slot="description" elementType="p" className="sl-field__hint">
            {hint}
          </AriaText>
        )
      )}
    </AriaComboBox>
  );
});

Combobox.displayName = 'Combobox';
