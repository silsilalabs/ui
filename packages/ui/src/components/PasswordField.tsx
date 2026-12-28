import { forwardRef, useCallback, useState, type ReactNode } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Icon } from '../foundations/Icon.js';
import { useMessages } from '../foundations/MessagesContext.js';
import { TextField, type TextFieldProps } from './TextField.js';

/** What a custom show/hide toggle receives from `PasswordField`. */
export interface PasswordToggleRenderProps {
  /** True while the password is shown as plain text. */
  readonly visible: boolean;
  readonly disabled: boolean;
  /** Flip between shown and hidden. */
  readonly toggle: () => void;
  readonly setVisible: (visible: boolean) => void;
  /** Localised accessible name for the toggle in its current state. */
  readonly label: string;
}

export interface PasswordFieldProps extends Omit<TextFieldProps, 'type' | 'trailing'> {
  /** Controlled visibility. */
  readonly visible?: boolean;
  /** Initial visibility when uncontrolled. Defaults to hidden. */
  readonly defaultVisible?: boolean;
  /** Called when the password is shown or hidden. */
  readonly onVisibleChange?: (visible: boolean) => void;
  /**
   * Replace the built-in eye button with your own. Return any node (for
   * example a text button). Give it `aria-pressed={visible}` and either show
   * `label` as its text or use it as `aria-label` on an icon-only button.
   */
  readonly renderToggle?: (props: PasswordToggleRenderProps) => ReactNode;
  /** Hide the toggle entirely (for example when the app shows one elsewhere). */
  readonly hideToggle?: boolean;
}

export const PasswordField = forwardRef<HTMLInputElement, PasswordFieldProps>(
  function PasswordField(
    {
      disabled = false,
      visible: controlledVisible,
      defaultVisible = false,
      onVisibleChange,
      renderToggle,
      hideToggle = false,
      ...rest
    },
    ref,
  ) {
    const [uncontrolledVisible, setUncontrolledVisible] = useState(defaultVisible);
    const visible = controlledVisible ?? uncontrolledVisible;
    const { t } = useMessages();

    const setVisible = useCallback(
      (next: boolean) => {
        if (controlledVisible === undefined) setUncontrolledVisible(next);
        onVisibleChange?.(next);
      },
      [controlledVisible, onVisibleChange],
    );
    const toggle = useCallback(() => setVisible(!visible), [setVisible, visible]);
    const label = visible ? t('action.hidePassword') : t('action.showPassword');

    let trailing: ReactNode = null;
    if (!hideToggle) {
      trailing = renderToggle ? (
        renderToggle({ visible, disabled, toggle, setVisible, label })
      ) : (
        <button
          type="button"
          disabled={disabled}
          className="sl-control__action"
          aria-label={label}
          aria-pressed={visible}
          onClick={toggle}
        >
          <Icon icon={visible ? EyeOff : Eye} size="sm" />
        </button>
      );
    }

    return (
      <TextField
        ref={ref}
        type={visible ? 'text' : 'password'}
        disabled={disabled}
        trailing={trailing}
        {...rest}
      />
    );
  },
);

PasswordField.displayName = 'PasswordField';
