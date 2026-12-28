import { forwardRef, useId, type ReactNode } from 'react';
import { Minus, Plus } from 'lucide-react';
import {
  Button as AriaButton,
  Group as AriaGroup,
  Input as AriaInput,
  Label as AriaLabel,
  NumberField as AriaNumberField,
  type NumberFieldProps as AriaNumberFieldProps,
} from 'react-aria-components';
import { Icon } from '../foundations/Icon.js';
import { useMessages } from '../foundations/MessagesContext.js';
import { VisuallyHidden } from '../foundations/VisuallyHidden.js';
import { cx } from '../lib/variants.js';
import { AlertCircle } from 'lucide-react';

export interface NumberFieldProps extends Omit<AriaNumberFieldProps, 'children'> {
  /** Visible label. */
  readonly label?: ReactNode;
  /** Help text under the field, linked with `aria-describedby`. Hidden while `error` is set. */
  readonly hint?: ReactNode;
  /** Error message. Marks the field invalid and takes the place of the hint. */
  readonly error?: ReactNode;
  /** Marks the field required and shows a marker after the label. */
  readonly required?: boolean;
  /** Placeholder text for the input. */
  readonly placeholder?: string;
  /** Shows the decrease and increase buttons. Defaults to true. */
  readonly showSteppers?: boolean;
  /** Content after the number inside the field, such as a unit. */
  readonly suffix?: ReactNode;
  readonly className?: string;
}

export const NumberField = forwardRef<HTMLDivElement, NumberFieldProps>(function NumberField(
  {
    label,
    hint,
    error,
    required = false,
    isDisabled = false,
    placeholder,
    showSteppers = true,
    suffix,
    className,
    ...rest
  },
  ref,
) {
  const { t } = useMessages();
  const baseId = useId();
  const hintId = `${baseId}-hint`;
  const errorId = `${baseId}-error`;

  return (
    <AriaNumberField
      ref={ref}
      isRequired={required}
      isDisabled={isDisabled}
      isInvalid={Boolean(error)}
      className={cx('sl-field', className)}
      {...rest}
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
      <AriaGroup
        className={cx(
          'sl-control',
          Boolean(error) && 'sl-control--invalid',
          isDisabled && 'sl-control--disabled',
        )}
      >
        <AriaInput
          className="sl-control__input sl-tabular"
          {...(placeholder !== undefined ? { placeholder } : {})}
          {...(error
            ? { 'aria-describedby': errorId }
            : hint
              ? { 'aria-describedby': hintId }
              : {})}
        />
        {suffix && <span className="sl-control__affix">{suffix}</span>}
        {showSteppers && (
          <span className="sl-control__stepper">
            <AriaButton
              slot="decrement"
              aria-label={t('input.decrement')}
              className="sl-control__action"
            >
              <Icon icon={Minus} size="xs" />
            </AriaButton>
            <AriaButton
              slot="increment"
              aria-label={t('input.increment')}
              className="sl-control__action"
            >
              <Icon icon={Plus} size="xs" />
            </AriaButton>
          </span>
        )}
      </AriaGroup>
      {error ? (
        <p id={errorId} role="alert" className="sl-field__error">
          <Icon icon={AlertCircle} size="xs" />
          <span>{error}</span>
        </p>
      ) : (
        hint && (
          <p id={hintId} className="sl-field__hint">
            {hint}
          </p>
        )
      )}
    </AriaNumberField>
  );
});

NumberField.displayName = 'NumberField';
