import { forwardRef, type ReactNode } from 'react';
import { AlertCircle } from 'lucide-react';
import {
  Label as AriaLabel,
  Radio as AriaRadio,
  RadioGroup as AriaRadioGroup,
  type RadioGroupProps as AriaRadioGroupProps,
  type RadioProps as AriaRadioProps,
  Text as AriaText,
} from 'react-aria-components';
import { Icon } from '../foundations/Icon.js';
import { useMessages } from '../foundations/MessagesContext.js';
import { VisuallyHidden } from '../foundations/VisuallyHidden.js';
import { cx } from '../lib/variants.js';

export interface RadioGroupProps extends Omit<AriaRadioGroupProps, 'children'> {
  /** Visible group label. */
  readonly label?: ReactNode;
  /** Help text under the options. Hidden while `error` is set. */
  readonly hint?: ReactNode;
  /** Error message. Marks the group invalid and takes the place of the hint. */
  readonly error?: ReactNode;
  /** Marks the group required and shows a marker after the label. */
  readonly required?: boolean;
  readonly orientation?: 'vertical' | 'horizontal';
  readonly className?: string;
  /** The `Radio` options. */
  readonly children: ReactNode;
}

export const RadioGroup = forwardRef<HTMLDivElement, RadioGroupProps>(function RadioGroup(
  { label, hint, error, required = false, orientation = 'vertical', className, children, ...rest },
  ref,
) {
  const { t } = useMessages();

  return (
    <AriaRadioGroup
      ref={ref}
      orientation={orientation}
      isRequired={required}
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
      <div
        className={cx('sl-radio-list', orientation === 'horizontal' && 'sl-radio-list--horizontal')}
      >
        {children}
      </div>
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
    </AriaRadioGroup>
  );
});

RadioGroup.displayName = 'RadioGroup';

export interface RadioProps extends Omit<AriaRadioProps, 'children'> {
  /** Text next to the radio. */
  readonly label: ReactNode;
  /** Smaller text under the label. */
  readonly description?: ReactNode;
  readonly className?: string;
}

export const Radio = forwardRef<HTMLLabelElement, RadioProps>(function Radio(
  { label, description, className, ...rest },
  ref,
) {
  return (
    <AriaRadio ref={ref} className={cx('sl-choice', className)} {...rest}>
      <span className="sl-choice__radio" aria-hidden="true" />
      <span className="sl-choice__text">
        <span>{label}</span>
        {description !== undefined && <span className="sl-choice__desc">{description}</span>}
      </span>
    </AriaRadio>
  );
});

Radio.displayName = 'Radio';
