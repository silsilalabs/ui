import { forwardRef, useEffect, useMemo, useRef, useState, type ButtonHTMLAttributes } from 'react';
import { Check, Copy } from 'lucide-react';
import { useMessages } from '../foundations/MessagesContext.js';
import { mergeRefs, readDurationToken } from '../lib/cssTokens.js';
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
  /**
   * How long the "Copied" state shows, in milliseconds. Defaults to the
   * `--sl-duration-feedback` token.
   */
  readonly resetAfter?: number;
  /** Visual style, as on Button. Defaults to `ghost`. */
  readonly variant?: ButtonProps['variant'];
  /** Button size. Defaults to `md`. */
  readonly size?: ButtonProps['size'];
}

/** Used only when the library CSS (and so `--sl-duration-feedback`) is not loaded. */
const FEEDBACK_FALLBACK_MS = 2000;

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
    resetAfter,
    variant = 'ghost',
    size = 'md',
    onClick,
    className,
    ...rest
  },
  ref,
) {
  const { t } = useMessages();
  const [copied, setCopied] = useState(false);
  const own = useRef<HTMLButtonElement | null>(null);
  const setRef = useMemo(() => mergeRefs(ref, own), [ref]);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const copy = async () => {
    const text = typeof value === 'function' ? value() : value;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(
        () => setCopied(false),
        resetAfter ??
          readDurationToken(own.current, '--sl-duration-feedback') ??
          FEEDBACK_FALLBACK_MS,
      );
      onCopy?.(text);
    } catch (error) {
      onCopyError?.(error);
    }
  };

  return (
    <>
      <IconButton
        ref={setRef}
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
