import { forwardRef, type ReactNode } from 'react';
import { Switch as AriaSwitch, type SwitchProps as AriaSwitchProps } from 'react-aria-components';
import { cx } from '../lib/variants.js';

export interface SwitchProps extends Omit<AriaSwitchProps, 'children'> {
  /** Text next to the switch. */
  readonly label?: ReactNode;
  /** Smaller text under the label. */
  readonly description?: ReactNode;
  readonly className?: string;
}

export const Switch = forwardRef<HTMLLabelElement, SwitchProps>(function Switch(
  { label, description, className, ...rest },
  ref,
) {
  return (
    <AriaSwitch ref={ref} className={cx('sl-choice', className)} {...rest}>
      <span className="sl-switch__track" aria-hidden="true">
        <span className="sl-switch__thumb" />
      </span>
      {(label !== undefined || description !== undefined) && (
        <span className="sl-choice__text">
          {label !== undefined && <span>{label}</span>}
          {description !== undefined && <span className="sl-choice__desc">{description}</span>}
        </span>
      )}
    </AriaSwitch>
  );
});

Switch.displayName = 'Switch';
