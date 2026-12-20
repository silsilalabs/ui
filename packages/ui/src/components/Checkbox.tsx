import { forwardRef, type ReactNode } from 'react';
import { AlertCircle, Check, Minus } from 'lucide-react';
import {
  Checkbox as AriaCheckbox,
  type CheckboxProps as AriaCheckboxProps,
} from 'react-aria-components';
import { Icon } from '../foundations/Icon.js';
import { cx } from '../lib/variants.js';

export interface CheckboxProps extends Omit<AriaCheckboxProps, 'children'> {
  readonly label?: ReactNode;
  readonly description?: ReactNode;
  readonly error?: ReactNode;
  readonly className?: string;
}

export const Checkbox = forwardRef<HTMLLabelElement, CheckboxProps>(function Checkbox(
  { label, description, error, className, isInvalid, ...rest },
  ref,
) {
  return (
    <div className={cx('sl-field', className)}>
      <AriaCheckbox
        ref={ref}
        isInvalid={isInvalid ?? Boolean(error)}
        className="sl-choice"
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
        <p role="alert" className="sl-field__error">
          <Icon icon={AlertCircle} size="xs" />
          <span>{error}</span>
        </p>
      )}
    </div>
  );
});

Checkbox.displayName = 'Checkbox';
