import { forwardRef, type ReactNode } from 'react';
import { AlertCircle, Check, ChevronDown } from 'lucide-react';
import {
  Button as AriaButton,
  Label as AriaLabel,
  ListBox as AriaListBox,
  ListBoxItem as AriaListBoxItem,
  Select as AriaSelect,
  SelectValue as AriaSelectValue,
} from 'react-aria-components';
import { Icon } from '../foundations/Icon.js';
import { useMessages } from '../foundations/MessagesContext.js';
import { VisuallyHidden } from '../foundations/VisuallyHidden.js';
import { cx } from '../lib/variants.js';
import { TopLayerPopover } from '../lib/TopLayerPopover.js';

export interface SelectOption {
  readonly value: string;
  readonly label: string;
  readonly description?: string;
  readonly disabled?: boolean;
}

export interface SelectProps {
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
  readonly onChange?: (value: string) => void;
  readonly className?: string;
  readonly 'aria-label'?: string;
}

export const Select = forwardRef<HTMLDivElement, SelectProps>(function Select(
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
    onChange,
    className,
    'aria-label': ariaLabel,
  },
  ref,
) {
  const { t } = useMessages();
  const effectivePlaceholder = placeholder ?? t('input.selectPlaceholder');

  return (
    <AriaSelect
      ref={ref}
      isRequired={required}
      isDisabled={disabled}
      isInvalid={Boolean(error)}
      placeholder={effectivePlaceholder}
      onSelectionChange={(key) => {
        if (key !== null) onChange?.(String(key));
      }}
      className={cx('sl-field', className)}
      {...(name !== undefined ? { name } : {})}
      {...(!label ? { 'aria-label': ariaLabel ?? effectivePlaceholder } : {})}
      {...(value !== undefined ? { selectedKey: value ?? null } : {})}
      {...(defaultValue !== undefined ? { defaultSelectedKey: defaultValue } : {})}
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
      <AriaButton
        className={cx('sl-select-trigger', Boolean(error) && 'sl-select-trigger--invalid')}
      >
        <AriaSelectValue className="sl-select-value" />
        <Icon icon={ChevronDown} size="sm" tone="muted" />
      </AriaButton>
      <TopLayerPopover className="sl-listbox-popover" offset={6}>
        <AriaListBox
          items={options.map((opt) => ({ ...opt, id: opt.value }))}
          className="sl-listbox"
        >
          {(item) => (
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
    </AriaSelect>
  );
});

Select.displayName = 'Select';
