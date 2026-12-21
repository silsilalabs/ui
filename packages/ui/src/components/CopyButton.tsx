import { forwardRef, useEffect, useRef, useState, type ButtonHTMLAttributes } from 'react';
import { Check, Copy } from 'lucide-react';
import { useMessages } from '../foundations/MessagesContext.js';
import { cx } from '../lib/variants.js';
import { IconButton } from './IconButton.js';
import type { ButtonProps } from './Button.js';

export interface CopyButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'children' | 'value' | 'onCopy'
> {
  /** Text to copy, or a function that returns it when pressed. */
  readonly value: string | (() => string);
  /** Accessible name before copying. Defaults to the "Copy" message. */
  readonly label?: string;
  /** Called after the text is on the clipboard. */
  readonly onCopy?: (text: string) => void;
  /** Called when the clipboard refuses the text (no permission, insecure page). */
  readonly onCopyError?: (error: unknown) => void;
  /** How long the "Copied" state shows, in milliseconds. */
  readonly resetAfter?: number;
  readonly variant?: ButtonProps['variant'];
  readonly size?: ButtonProps['size'];
}

/**
 * Icon button that copies text to the clipboard, then shows a check and announces
 * "Copied" to screen readers for a moment.
 */
export const CopyButton = forwardRef<HTMLButtonElement, CopyButtonProps>(function CopyButton(
  {
    value,
    label,
    onCopy,
    onCopyError,
    resetAfter = 2000,
    variant = 'ghost',
    size = 'sm',
    onClick,
    className,
    ...rest
  },
  ref,
) {
  const { t } = useMessages();
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    const text = typeof value === 'function' ? value() : value;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), resetAfter);
      onCopy?.(text);
    } catch (error) {
      onCopyError?.(error);
    }
  };

  return (
    <>
      <IconButton
        ref={ref}
        icon={copied ? Check : Copy}
        label={copied ? t('action.copied') : (label ?? t('action.copy'))}
        variant={variant}
        size={size}
        className={cx('sl-copy-button', copied && 'sl-copy-button--copied', className)}
        data-copied={copied || undefined}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) void copy();
        }}
        {...rest}
      />
      <span className="sl-visually-hidden" role="status" aria-live="polite">
        {copied ? t('status.copied') : ''}
      </span>
    </>
  );
});

CopyButton.displayName = 'CopyButton';
