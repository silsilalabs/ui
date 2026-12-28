import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { X, type LucideIcon } from 'lucide-react';
import { Icon } from '../foundations/Icon.js';
import { useMessages } from '../foundations/MessagesContext.js';
import { cx } from '../lib/variants.js';

export interface ChipProps extends Omit<HTMLAttributes<HTMLElement>, 'onClick'> {
  /** Shows the chip as chosen and sets `aria-pressed` when it is a button. */
  readonly selected?: boolean;
  /** Disables the chip button and its remove button. */
  readonly disabled?: boolean;
  /** Small icon before the text. */
  readonly leadingIcon?: LucideIcon;
  /** Makes the chip a toggle button. Has no effect when `onRemove` is set. */
  readonly onPress?: () => void;
  /** Adds a remove button after the text. */
  readonly onRemove?: () => void;
  /** Label used for the remove button's aria-label (e.g. "Groceries"). */
  readonly removeLabel?: string;
  readonly children: ReactNode;
}

export const Chip = forwardRef<HTMLElement, ChipProps>(function Chip(
  {
    selected = false,
    disabled = false,
    leadingIcon,
    onPress,
    onRemove,
    removeLabel,
    className,
    children,
    ...rest
  },
  ref,
) {
  const { t } = useMessages();
  const isInteractive = Boolean(onPress);

  const classes = cx(
    'sl-chip',
    isInteractive && 'sl-chip--interactive',
    selected && 'sl-chip--selected',
    className,
  );

  if (isInteractive && !onRemove) {
    return (
      <button
        ref={ref as React.Ref<HTMLButtonElement>}
        type="button"
        disabled={disabled}
        aria-pressed={selected}
        onClick={onPress}
        className={classes}
        {...rest}
      >
        {leadingIcon && <Icon icon={leadingIcon} size="xs" />}
        <span>{children}</span>
      </button>
    );
  }

  return (
    <span ref={ref as React.Ref<HTMLSpanElement>} className={classes} {...rest}>
      {leadingIcon && <Icon icon={leadingIcon} size="xs" />}
      <span>{children}</span>
      {onRemove && (
        <button
          type="button"
          className="sl-chip__remove"
          disabled={disabled}
          onClick={onRemove}
          aria-label={t('input.removeItem', {
            item: removeLabel ?? (typeof children === 'string' ? children : ''),
          })}
        >
          <Icon icon={X} size="xs" />
        </button>
      )}
    </span>
  );
});

Chip.displayName = 'Chip';
