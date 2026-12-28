import { forwardRef, useId, type ReactNode } from 'react';
import { AlertCircle, Check, Minus } from 'lucide-react';
import {
  Checkbox as AriaCheckbox,
  type CheckboxProps as AriaCheckboxProps,
} from 'react-aria-components';
import { Icon } from '../foundations/Icon.js';
import { cx } from '../lib/variants.js';

export interface CheckboxProps extends Omit<AriaCheckboxProps, 'children'> {
  /** Text next to the box. */
  readonly label?: ReactNode;
  /** Smaller text under the label. */
  readonly description?: ReactNode;
  /** Error message under the checkbox. Also marks it invalid unless `isInvalid` is set. */
  readonly error?: ReactNode;
  readonly className?: string;
}

export const Checkbox = forwardRef<HTMLLabelElement, CheckboxProps>(function Checkbox(
  { label, description, error, className, isInvalid, 'aria-describedby': describedBy, ...rest },
  ref,
) {
  const errorId = useId();
  const linkedBy = [describedBy, error ? errorId : undefined].filter(Boolean).join(' ');
  return (
    <div className={cx('sl-field', className)}>
      <AriaCheckbox
        ref={ref}
        isInvalid={isInvalid ?? Boolean(error)}
        className="sl-choice"
        {...(linkedBy ? { 'aria-describedby': linkedBy } : {})}
        {...rest}
      >
        {({ isSelected, isIndeterminate }) => (
          <>
            <span className="sl-choice__box" aria-hidden="true">
              {isIndeterminate ? (
                <Icon icon={Minus} size="xs" strokeWidth={2.5} />
              ) : isSelected ? (
                <Icon icon={Check} size="xs" strokeWidth={2.5} />
              ) : null}
            </span>
            {(label !== undefined || description !== undefined) && (
              <span className="sl-choice__text">
                {label !== undefined && <span>{label}</span>}
                {description !== undefined && (
                  <span className="sl-choice__desc">{description}</span>
                )}
              </span>
            )}
          </>
        )}
      </AriaCheckbox>
      {error && (
        <p id={errorId} role="alert" className="sl-field__error">
          <Icon icon={AlertCircle} size="xs" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
});

Checkbox.displayName = 'Checkbox';
