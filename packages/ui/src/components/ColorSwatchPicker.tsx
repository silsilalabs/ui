import { forwardRef, useId, type ReactNode } from 'react';
import { Check } from 'lucide-react';
import { Icon } from '../foundations/Icon.js';
import { useMessages } from '../foundations/MessagesContext.js';
import { cx } from '../lib/variants.js';
import { FormField } from './Form.js';

export interface ColorSwatch {
  readonly value: string;
  readonly label: string;
}

export interface ColorSwatchPickerProps {
  /** Visible label. A string label also names the radio group. */
  readonly label?: ReactNode;
  /** Help text under the swatches. Hidden while `error` is set. */
  readonly hint?: ReactNode;
  /** Error message under the swatches. */
  readonly error?: ReactNode;
  /** Preset colours, each with a hex `value` and a `label` that screen readers read. */
  readonly colors: readonly ColorSwatch[];
  /** Selected colour as hex. */
  readonly value: string;
  /** Called with the hex value of the chosen swatch or custom colour. */
  readonly onChange: (hex: string) => void;
  /** Adds a native colour input for any other colour. */
  readonly allowCustom?: boolean;
  /** Turns off every swatch. */
  readonly disabled?: boolean;
  /** Class for the outer field wrapper. */
  readonly className?: string;
}

export const ColorSwatchPicker = forwardRef<HTMLDivElement, ColorSwatchPickerProps>(
  function ColorSwatchPicker(
    {
      label,
      hint,
      error,
      colors,
      value,
      onChange,
      allowCustom = false,
      disabled = false,
      className,
    },
    ref,
  ) {
    const { t } = useMessages();
    const id = useId();
    const normalizedValue = value.toLowerCase();

    return (
      <FormField
        label={label}
        hint={hint}
        hintId={`${id}-hint`}
        error={error}
        errorId={`${id}-error`}
        className={className}
      >
        <div
          ref={ref}
          role="radiogroup"
          {...(error || hint ? { 'aria-describedby': error ? `${id}-error` : `${id}-hint` } : {})}
          aria-label={typeof label === 'string' ? label : t('input.customColor')}
          className="sl-swatch-grid"
        >
          {colors.map((swatch) => {
            const selected = swatch.value.toLowerCase() === normalizedValue;
            return (
              <button
                key={swatch.value}
                type="button"
                role="radio"
                aria-checked={selected}
                aria-label={swatch.label}
                disabled={disabled}
                onClick={() => onChange(swatch.value)}
                className="sl-swatch"
              >
                <span className="sl-swatch__fill" style={{ backgroundColor: swatch.value }}>
                  {selected && <Icon icon={Check} size="xs" strokeWidth={2.5} />}
                </span>
              </button>
            );
          })}
          {allowCustom && (
            <label htmlFor={`${id}-custom`} className="sl-swatch-custom">
              <input
                id={`${id}-custom`}
                type="color"
                disabled={disabled}
                value={value}
                onChange={(e) => onChange(e.target.value)}
              />
              <span>{t('input.customColor')}</span>
            </label>
          )}
        </div>
      </FormField>
    );
  },
);

ColorSwatchPicker.displayName = 'ColorSwatchPicker';
