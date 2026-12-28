import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { X, type LucideIcon } from 'lucide-react';
import { Icon } from '../foundations/Icon.js';
import { useMessages } from '../foundations/MessagesContext.js';
import { variants, type VariantProps } from '../lib/variants.js';

const tagVariants = variants({
  base: 'sl-tag',
  variants: {
    tone: {
      neutral: '',
      primary: 'sl-tag--primary',
      success: 'sl-tag--success',
      warning: 'sl-tag--warning',
      danger: 'sl-tag--danger',
      info: 'sl-tag--info',
    },
  },
  defaultVariants: {
    tone: 'neutral',
  },
});

export interface TagProps
  extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof tagVariants> {
  /** Small icon before the text. */
  readonly leadingIcon?: LucideIcon;
  /** Adds a remove button after the text. */
  readonly onRemove?: () => void;
  /** Name used in the remove button's label. Defaults to the text when it is a string. */
  readonly removeLabel?: string;
  readonly children: ReactNode;
}

export const Tag = forwardRef<HTMLSpanElement, TagProps>(function Tag(
  { tone, leadingIcon, onRemove, removeLabel, className, children, ...rest },
  ref,
) {
  const { t } = useMessages();

  return (
    <span
      ref={ref}
      className={tagVariants({
        ...(tone !== undefined ? { tone } : {}),
        ...(className !== undefined ? { className } : {}),
      })}
      {...rest}
    >
      {leadingIcon && <Icon icon={leadingIcon} size="xs" />}
      <span>{children}</span>
      {onRemove && (
        <button
          type="button"
          className="sl-chip__remove"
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

Tag.displayName = 'Tag';
