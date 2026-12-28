import { forwardRef, type FormHTMLAttributes, type HTMLAttributes, type ReactNode } from 'react';
import { AlertCircle } from 'lucide-react';
import { Icon } from '../foundations/Icon.js';
import { useMessages } from '../foundations/MessagesContext.js';
import { VisuallyHidden } from '../foundations/VisuallyHidden.js';
import { cx } from '../lib/variants.js';

export interface FormProps extends FormHTMLAttributes<HTMLFormElement> {}

export const Form = forwardRef<HTMLFormElement, FormProps>(function Form(
  { noValidate = true, className, ...rest },
  ref,
) {
  return <form ref={ref} noValidate={noValidate} className={cx('sl-form', className)} {...rest} />;
});

Form.displayName = 'Form';

export interface FormFieldProps extends HTMLAttributes<HTMLDivElement> {
  /** Visible label, rendered as a `<label>`. */
  readonly label?: ReactNode;
  /** Id of the control the label belongs to. */
  readonly htmlFor?: string;
  /** Help text under the control. Hidden while `error` is set. */
  readonly hint?: ReactNode;
  /** Id for the hint paragraph, so the control can point to it with `aria-describedby`. */
  readonly hintId?: string;
  /** Error message under the control, announced with `role="alert"`. */
  readonly error?: ReactNode;
  /** Id for the error paragraph, so the control can point to it with `aria-describedby`. */
  readonly errorId?: string;
  /** Shows a required marker after the label, with a hidden "Required" for screen readers. */
  readonly required?: boolean;
  /** Shows "(Optional)" after the label. Ignored when `required` is set. */
  readonly optional?: boolean;
  /** Content at the end of the footer row, such as a character count. */
  readonly footerEnd?: ReactNode;
  /** The control itself. */
  readonly children: ReactNode;
}

export const FormField = forwardRef<HTMLDivElement, FormFieldProps>(function FormField(
  {
    label,
    htmlFor,
    hint,
    hintId,
    error,
    errorId,
    required = false,
    optional = false,
    footerEnd,
    className,
    children,
    ...rest
  },
  ref,
) {
  const { t } = useMessages();

  return (
    <div ref={ref} className={cx('sl-field', className)} {...rest}>
      {label !== undefined && (
        <label className="sl-field__label-row" htmlFor={htmlFor}>
          <span>{label}</span>
          {required && (
            <>
              <span className="sl-field__required" aria-hidden="true">
                *
              </span>
              <VisuallyHidden>{t('a11y.required')}</VisuallyHidden>
            </>
          )}
          {!required && optional && (
            <span className="sl-field__optional">({t('a11y.optional')})</span>
          )}
        </label>
      )}
      {children}
      {(error || hint || footerEnd) && (
        <div className="sl-field__footer">
          <div>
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
          </div>
          {footerEnd}
        </div>
      )}
    </div>
  );
});

FormField.displayName = 'FormField';
