import {
  forwardRef,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { Check } from 'lucide-react';
import { Icon } from '../foundations/Icon.js';
import { useMessages } from '../foundations/MessagesContext.js';
import { cx } from '../lib/variants.js';
import { Chip } from './Chip.js';
import { FormField } from './Form.js';
import type { SelectOption } from './Select.js';

export interface MultiSelectProps {
  /** Visible label above the field. Pass one: it is the only way to name the input. */
  readonly label?: ReactNode;
  /** Help text under the field. Hidden while `error` is shown. */
  readonly hint?: ReactNode;
  /** Error message under the field. Marks the input invalid and is announced. */
  readonly error?: ReactNode;
  /** Marks the field as required and shows an asterisk after the label. */
  readonly required?: boolean;
  /** Stops typing, picking and removing chips. */
  readonly disabled?: boolean;
  /** Text shown while nothing is picked. Defaults to the "Select an option" message. */
  readonly placeholder?: string;
  /** Options to filter and choose from. */
  readonly options: readonly SelectOption[];
  /** Values of the picked options, shown as chips in this order. */
  readonly values: readonly string[];
  /** Called with the full new list of picked values. */
  readonly onChange: (nextValues: string[]) => void;
  /** Extra class for the field wrapper. */
  readonly className?: string;
}

export const MultiSelect = forwardRef<HTMLInputElement, MultiSelectProps>(function MultiSelect(
  {
    label,
    hint,
    error,
    required = false,
    disabled = false,
    placeholder,
    options,
    values,
    onChange,
    className,
  },
  ref,
) {
  const { t } = useMessages();
  const id = useId();
  const listboxId = `${id}-listbox`;
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const optionByValue = useMemo(() => new Map(options.map((opt) => [opt.value, opt])), [options]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        (opt.description?.toLowerCase().includes(q) ?? false),
    );
  }, [options, query]);

  function toggleValue(val: string) {
    if (disabled) return;
    if (values.includes(val)) {
      onChange(values.filter((v) => v !== val));
    } else {
      onChange([...values, val]);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((prev) => (filtered.length === 0 ? 0 : (prev + 1) % filtered.length));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((prev) =>
        filtered.length === 0 ? 0 : (prev - 1 + filtered.length) % filtered.length,
      );
    } else if (event.key === 'Enter' && open && filtered[activeIndex]) {
      event.preventDefault();
      const target = filtered[activeIndex];
      if (target && !target.disabled) toggleValue(target.value);
    } else if (event.key === 'Backspace' && query === '' && values.length > 0) {
      onChange(values.slice(0, -1));
    } else if (event.key === 'Escape') {
      setOpen(false);
    }
  }

  return (
    <FormField
      label={label}
      htmlFor={id}
      hint={hint}
      hintId={`${id}-hint`}
      error={error}
      errorId={`${id}-error`}
      required={required}
      className={className}
    >
      <div
        ref={containerRef}
        className={cx(
          'sl-chip-input',
          Boolean(error) && 'sl-chip-input--invalid',
          disabled && 'sl-chip-input--disabled',
        )}
        onBlur={(e) => {
          if (!containerRef.current?.contains(e.relatedTarget as Node | null)) {
            setOpen(false);
          }
        }}
      >
        {values.map((val) => {
          const opt = optionByValue.get(val);
          const itemLabel = opt?.label ?? val;
          return (
            <Chip
              key={val}
              disabled={disabled}
              removeLabel={itemLabel}
              onRemove={() => toggleValue(val)}
            >
              {itemLabel}
            </Chip>
          );
        })}
        <input
          ref={ref}
          id={id}
          type="text"
          role="combobox"
          aria-expanded={open}
          aria-controls={open && !disabled ? listboxId : undefined}
          aria-autocomplete="list"
          aria-invalid={error ? true : undefined}
          {...(error || hint ? { 'aria-describedby': error ? `${id}-error` : `${id}-hint` } : {})}
          disabled={disabled}
          value={query}
          placeholder={values.length === 0 ? (placeholder ?? t('input.selectPlaceholder')) : ''}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setActiveIndex(0);
          }}
          onKeyDown={handleKeyDown}
          className="sl-chip-input__field"
        />
        {open && !disabled && (
          <div
            id={listboxId}
            role="listbox"
            aria-multiselectable="true"
            className="sl-chip-input__dropdown"
          >
            {filtered.length === 0 ? (
              <div className="sl-listbox-empty">{t('empty.noResults.title')}</div>
            ) : (
              filtered.map((opt, idx) => {
                const isSelected = values.includes(opt.value);
                return (
                  <div
                    key={opt.value}
                    role="option"
                    aria-selected={isSelected}
                    aria-disabled={opt.disabled || undefined}
                    className={cx(
                      'sl-listbox-option',
                      idx === activeIndex && 'sl-listbox-option--active',
                      isSelected && 'sl-listbox-option--selected',
                    )}
                    onMouseDown={(e) => {
                      e.preventDefault();
                      if (!opt.disabled) toggleValue(opt.value);
                    }}
                  >
                    <span className="sl-listbox-option__text">
                      <span>{opt.label}</span>
                      {opt.description && (
                        <span className="sl-listbox-option__desc">{opt.description}</span>
                      )}
                    </span>
                    {isSelected && <Icon icon={Check} size="sm" tone="primary" />}
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </FormField>
  );
});

MultiSelect.displayName = 'MultiSelect';
