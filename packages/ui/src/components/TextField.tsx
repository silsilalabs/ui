import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import { cx } from '../lib/variants.js';
import { FormField } from './Form.js';
import { Spinner } from './Spinner.js';

export interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  readonly label?: ReactNode;
  readonly hint?: ReactNode;
  readonly error?: ReactNode;
  readonly optional?: boolean;
  readonly loading?: boolean;
  readonly leading?: ReactNode;
  readonly trailing?: ReactNode;
  readonly tabular?: boolean;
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
