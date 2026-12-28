import { forwardRef, useId, type ReactNode, type TextareaHTMLAttributes } from 'react';
import { Text } from '../foundations/Text.js';
import { cx } from '../lib/variants.js';
import { FormField } from './Form.js';

export interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  /** Visible label. */
  readonly label?: ReactNode;
  /** Help text under the field, linked with `aria-describedby`. Hidden while `error` is set. */
  readonly hint?: ReactNode;
  /** Error message. Marks the text area invalid and takes the place of the hint. */
  readonly error?: ReactNode;
  /** Shows "(Optional)" after the label. */
  readonly optional?: boolean;
  /** Shows a `length/maxLength` count under the field. Needs `maxLength` and counts a controlled string `value`. */
  readonly showCount?: boolean;
  /** Class for the outer field wrapper. `className` goes on the text area. */
  readonly containerClassName?: string;
}

export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextArea(
  {
    id: providedId,
    label,
    hint,
    error,
    required = false,
    optional = false,
    showCount = false,
    maxLength,
    value,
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

  const currentLength = typeof value === 'string' ? value.length : 0;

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
      footerEnd={
        showCount && maxLength !== undefined ? (
          <Text as="span" variant="caption" tone="muted" tabular>
            {currentLength}/{maxLength}
          </Text>
        ) : undefined
      }
    >
      <textarea
        ref={ref}
        id={id}
        required={required}
        maxLength={maxLength}
        value={value}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cx('sl-textarea', Boolean(error) && 'sl-textarea--invalid', className)}
        {...rest}
      />
    </FormField>
  );
});

TextArea.displayName = 'TextArea';
