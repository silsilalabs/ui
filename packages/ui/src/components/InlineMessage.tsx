import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, type LucideIcon } from 'lucide-react';
import { Icon } from '../foundations/Icon.js';
import { variants, type VariantProps } from '../lib/variants.js';

export type InlineMessageTone = 'info' | 'success' | 'warning' | 'danger';

const inlineMessageVariants = variants({
  base: 'sl-inline-message',
  variants: {
    tone: {
      info: 'sl-inline-message--info',
      success: 'sl-inline-message--success',
      warning: 'sl-inline-message--warning',
      danger: 'sl-inline-message--danger',
    },
  },
  defaultVariants: {
    tone: 'info',
  },
});

const ICONS: Readonly<Record<InlineMessageTone, LucideIcon>> = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  danger: AlertCircle,
};

export interface InlineMessageProps
  extends HTMLAttributes<HTMLParagraphElement>, VariantProps<typeof inlineMessageVariants> {
  /** Colour and icon. `danger` uses role `alert`; the others role `status`. */
  readonly tone?: InlineMessageTone;
  /** Replaces the tone's icon. */
  readonly icon?: LucideIcon;
  /** Short message text. */
  readonly children: ReactNode;
}

export const InlineMessage = forwardRef<HTMLParagraphElement, InlineMessageProps>(
  function InlineMessage({ tone = 'info', icon, className, children, ...rest }, ref) {
    const IconComponent = icon ?? ICONS[tone];
    return (
      <p
        ref={ref}
        role={tone === 'danger' ? 'alert' : 'status'}
        className={inlineMessageVariants({
          tone,
          ...(className !== undefined ? { className } : {}),
        })}
        {...rest}
      >
        <Icon icon={IconComponent} size="xs" />
        <span>{children}</span>
      </p>
    );
  },
);

InlineMessage.displayName = 'InlineMessage';
