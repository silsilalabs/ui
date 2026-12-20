import { forwardRef, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { Icon } from '../foundations/Icon.js';
import { useMessages } from '../foundations/MessagesContext.js';
import { TextField, type TextFieldProps } from './TextField.js';

export type PasswordFieldProps = Omit<TextFieldProps, 'type' | 'trailing'>;

export const PasswordField = forwardRef<HTMLInputElement, PasswordFieldProps>(
  function PasswordField({ disabled = false, ...rest }, ref) {
    const [visible, setVisible] = useState(false);
    const { t } = useMessages();

    return (
      <TextField
        ref={ref}
        type={visible ? 'text' : 'password'}
        disabled={disabled}
        trailing={
          <button
            type="button"
            disabled={disabled}
            className="sl-control__action"
            aria-label={visible ? t('action.hidePassword') : t('action.showPassword')}
            aria-pressed={visible}
            onClick={() => setVisible((prev) => !prev)}
          >
            <Icon icon={visible ? EyeOff : Eye} size="sm" />
          </button>
        }
        {...rest}
      />
    );
  },
);

PasswordField.displayName = 'PasswordField';
