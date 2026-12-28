import { forwardRef, type ReactNode } from 'react';
import { AlertCircle, Check, ChevronDown } from 'lucide-react';
import {
  Button as AriaButton,
  Header as AriaHeader,
  Label as AriaLabel,
  ListBox as AriaListBox,
  ListBoxItem as AriaListBoxItem,
  ListBoxSection as AriaListBoxSection,
  Select as AriaSelect,
  SelectValue as AriaSelectValue,
  Text as AriaText,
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

/** A labelled section of options, e.g. accounts grouped by type. */
export interface SelectOptionGroup {
  /** Section heading shown above its options and announced by screen readers. */
  readonly label: string;
  /** Stable key for the section. Defaults to the label. */
  readonly id?: string;
  readonly options: readonly SelectOption[];
}

export type SelectItem = SelectOption | SelectOptionGroup;

export function isSelectOptionGroup(item: SelectItem): item is SelectOptionGroup {
  return 'options' in item && Array.isArray(item.options);
}

/** Flattens options and grouped sections into one list of options. */
export function flattenSelectItems(items: readonly SelectItem[]): SelectOption[] {
  return items.flatMap((item) => (isSelectOptionGroup(item) ? [...item.options] : [item]));
}

export interface SelectProps {
  /** Visible label above the trigger. Without one, `aria-label` or the placeholder names the field. */
  readonly label?: ReactNode;
  /** Help text under the field. Hidden while `error` is shown. */
  readonly hint?: ReactNode;
  /** Error message under the field. Marks the field invalid and is announced. */
  readonly error?: ReactNode;
  /** Marks the field as required and shows an asterisk after the label. */
  readonly required?: boolean;
  /** Stops the field from opening or changing. */
  readonly disabled?: boolean;
  /** Text shown when nothing is picked. Defaults to the "Select an option" message. */
  readonly placeholder?: string;
  /** Form field name, so the picked value is sent with a native form. */
  readonly name?: string;
  /**
   * Options to choose from. Mix in `{ label, options }` groups to show labelled sections,
   * e.g. accounts grouped by type. Empty groups are left out.
   */
  readonly options: readonly SelectItem[];
  /** Value of the picked option (controlled), or `null` for none. */
  readonly value?: string | null;
  /** Value of the option picked at first (uncontrolled). */
  readonly defaultValue?: string;
  /** Called with the value of the option that was picked. */
  readonly onChange?: (value: string) => void;
  /** Extra class for the field wrapper. */
  readonly className?: string;
  /** Accessible name when there is no `label`. Defaults to the placeholder. */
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
        <AriaListBox className="sl-listbox">
          {options.map((item) =>
            isSelectOptionGroup(item)
              ? item.options.length > 0 && (
                  <AriaListBoxSection
                    key={`group:${item.id ?? item.label}`}
                    id={`group:${item.id ?? item.label}`}
                    className="sl-listbox-section"
                  >
                    <AriaHeader className="sl-listbox-section__header">{item.label}</AriaHeader>
                    {item.options.map(renderOption)}
                  </AriaListBoxSection>
                )
              : renderOption(item),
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
    </AriaSelect>
  );
});

Select.displayName = 'Select';

function renderOption(item: SelectOption) {
  return (
    <AriaListBoxItem
      key={item.value}
      id={item.value}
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
  );
}
