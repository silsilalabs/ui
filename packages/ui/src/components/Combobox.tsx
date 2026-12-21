import { forwardRef, type ReactNode } from 'react';
import { AlertCircle, Check, ChevronDown } from 'lucide-react';
import {
  Button as AriaButton,
  ComboBox as AriaComboBox,
  Input as AriaInput,
  Label as AriaLabel,
  ListBox as AriaListBox,
  ListBoxItem as AriaListBoxItem,
} from 'react-aria-components';
import { Icon } from '../foundations/Icon.js';
import { useMessages } from '../foundations/MessagesContext.js';
import { VisuallyHidden } from '../foundations/VisuallyHidden.js';
import { cx } from '../lib/variants.js';
import type { SelectOption } from './Select.js';
import { TopLayerPopover } from '../lib/TopLayerPopover.js';

export interface ComboboxProps {
  readonly label?: ReactNode;
  readonly hint?: ReactNode;
  readonly error?: ReactNode;
  readonly required?: boolean;
  readonly disabled?: boolean;
  readonly placeholder?: string;
  readonly name?: string;
  readonly options: readonly SelectOption[];
  readonly value?: string | null;
  readonly defaultValue?: string;
  readonly inputValue?: string;
  readonly allowsCustomValue?: boolean;
  readonly onChange?: (value: string | null) => void;
  readonly onInputChange?: (input: string) => void;
  readonly className?: string;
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
        <p role="alert" className="sl-field__error">
          <Icon icon={AlertCircle} size="xs" />
          <span>{error}</span>
        </p>
      ) : (
        hint && <p className="sl-field__hint">{hint}</p>
      )}
    </AriaComboBox>
  );
});

Combobox.displayName = 'Combobox';
