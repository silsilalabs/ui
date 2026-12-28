import {
  forwardRef,
  useId,
  useState,
  type CSSProperties,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';
import { useMessages } from '../foundations/MessagesContext.js';
import { cx } from '../lib/variants.js';
import { FormField } from './Form.js';
import { toWesternDigits } from '../lib/digits.js';

export interface CodeInputProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'value' | 'defaultValue' | 'onChange' | 'size' | 'maxLength' | 'type'
> {
  /** Number of characters. Defaults to 6. */
  readonly length?: number;
  /** `numeric` (default) for one-time codes and PINs; `alphanumeric` for letters too. */
  readonly kind?: 'numeric' | 'alphanumeric';
  /** Hide what is typed, for a PIN. */
  readonly secret?: boolean;
  /** Controlled code. */
  readonly value?: string;
  /** Starting code when uncontrolled. */
  readonly defaultValue?: string;
  /** Called with the cleaned code (separators removed, letters in upper case) on every change. */
  readonly onChange?: (value: string) => void;
  /** Called once every box is filled. */
  readonly onComplete?: (value: string) => void;
  /** Visible label. Defaults to "Verification code". */
  readonly label?: ReactNode;
  /** Help text. Defaults to "Enter the {length}-digit code". */
  readonly hint?: ReactNode;
  /** Error message. Marks the input invalid and takes the place of the hint. */
  readonly error?: ReactNode;
}

/**
 * One-time code or PIN entry shown as separate boxes. It is a single input under
 * the boxes, so paste, autofill from SMS (`autocomplete="one-time-code"`), screen
 * readers and password managers behave as they do in any text field.
 */
export const CodeInput = forwardRef<HTMLInputElement, CodeInputProps>(function CodeInput(
  {
    length = 6,
    kind = 'numeric',
    secret = false,
    value,
    defaultValue = '',
    onChange,
    onComplete,
    label,
    hint,
    error,
    disabled = false,
    required,
    id: idProp,
    className,
    autoComplete = 'one-time-code',
    onFocus,
    onBlur,
    ...rest
  },
  ref,
) {
  const { t } = useMessages();
  const generated = useId();
  const id = idProp ?? generated;
  const [inner, setInner] = useState(defaultValue);
  const current = (value ?? inner).slice(0, length);
  const [focused, setFocused] = useState(false);
  const pattern = kind === 'numeric' ? /[^0-9]/g : /[^0-9a-z]/gi;
  const hintText = hint ?? t('input.codeHint', { length });

  // No maxLength on the input: a pasted code such as "123 456" or "12-34-56" must
  // reach update() whole, so the separators are removed before the length cut.
  const update = (raw: string) => {
    const next = toWesternDigits(raw).replace(pattern, '').slice(0, length).toUpperCase();
    if (value === undefined) setInner(next);
    onChange?.(next);
    if (next.length === length && next !== current) onComplete?.(next);
  };

  return (
    <FormField
      label={label ?? t('input.codeLabel')}
      htmlFor={id}
      hint={hintText}
      hintId={`${id}-hint`}
      error={error}
      errorId={`${id}-error`}
      {...(required !== undefined ? { required } : {})}
      className={className}
    >
      <div
        className={cx(
          'sl-code-input',
          focused && 'sl-code-input--focused',
          Boolean(error) && 'sl-code-input--invalid',
          disabled && 'sl-code-input--disabled',
        )}
        style={{ '--sl-code-length': length } as CSSProperties}
        dir="ltr"
      >
        <input
          ref={ref}
          id={id}
          className="sl-code-input__field"
          type={secret ? 'password' : 'text'}
          inputMode={kind === 'numeric' ? 'numeric' : 'text'}
          autoComplete={autoComplete}
          autoCapitalize={kind === 'alphanumeric' ? 'characters' : 'off'}
          spellCheck={false}
          value={current}
          disabled={disabled}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : `${id}-hint`}
          onChange={(event) => update(event.target.value)}
          {...rest}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
        />
        <div className="sl-code-input__boxes" aria-hidden="true">
          {Array.from({ length }, (_, index) => {
            const char = current[index];
            const active = focused && index === Math.min(current.length, length - 1);
            return (
              <span
                key={index}
                className={cx(
                  'sl-code-input__box',
                  char !== undefined && 'sl-code-input__box--filled',
                  active && 'sl-code-input__box--active',
                )}
              >
                {char !== undefined ? (secret ? '•' : char) : ''}
              </span>
            );
          })}
        </div>
      </div>
    </FormField>
  );
});

CodeInput.displayName = 'CodeInput';
