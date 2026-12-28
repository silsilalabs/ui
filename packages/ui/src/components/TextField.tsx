import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { cx } from '../lib/variants.js';
import { FormField } from './Form.js';
import { Spinner } from './Spinner.js';

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  /** Visible label. */
  readonly label?: ReactNode;
  /** Help text under the field, linked with `aria-describedby`. Hidden while `error` is set. */
  readonly hint?: ReactNode;
  /** Error message. Marks the input invalid and takes the place of the hint. */
  readonly error?: ReactNode;
  /** Shows "(Optional)" after the label. */
  readonly optional?: boolean;
  /** Shows a small spinner at the end of the field in place of `trailing`. */
  readonly loading?: boolean;
  /** Content inside the field before the input, such as a currency code or an icon. */
  readonly leading?: ReactNode;
  /** Content inside the field after the input. */
  readonly trailing?: ReactNode;
  /** Uses tabular figures so numbers line up. */
  readonly tabular?: boolean;
  /** Class for the outer field wrapper. `className` goes on the input. */
  readonly containerClassName?: string;
}

export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  {
    id: providedId,
    label,
    hint,
    error,
    required = false,
    optional = false,
    disabled = false,
    loading = false,
    leading,
    trailing,
    tabular = false,
    className,
    containerClassName,
    'aria-describedby': ariaDescribedBy,
    ...rest
  },
  ref,
) {
  const autoId = useId();
  const id = providedId ?? autoId;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;

  const describedBy =
    [ariaDescribedBy, error ? errorId : undefined, !error && hint ? hintId : undefined]
      .filter(Boolean)
      .join(' ') || undefined;

  return (
    <FormField
      label={label}
      htmlFor={id}
      hint={hint}
      hintId={hintId}
      error={error}
      errorId={errorId}
      required={required}
      optional={optional}
      className={containerClassName}
    >
      <div
        className={cx(
          'sl-control',
          Boolean(error) && 'sl-control--invalid',
          disabled && 'sl-control--disabled',
        )}
      >
        {leading && <span className="sl-control__affix">{leading}</span>}
        <input
          ref={ref}
          id={id}
          required={required}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cx('sl-control__input', tabular && 'sl-tabular', className)}
          {...rest}
        />
        {loading ? (
          <Spinner size="xs" decorative />
        ) : (
          trailing && <span className="sl-control__affix">{trailing}</span>
        )}
      </div>
    </FormField>
  );
});

TextField.displayName = 'TextField';
