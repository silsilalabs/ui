import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X, type LucideIcon } from 'lucide-react';
import { Icon } from '../foundations/Icon.js';
import { useMessages } from '../foundations/MessagesContext.js';
import { variants, type VariantProps } from '../lib/variants.js';
import { IconButton } from './IconButton.js';

export type AlertTone = 'info' | 'success' | 'warning' | 'danger';

const alertVariants = variants({
  base: 'sl-alert',
  variants: {
    tone: {
      info: 'sl-alert--info',
      success: 'sl-alert--success',
      warning: 'sl-alert--warning',
      danger: 'sl-alert--danger',
    },
    layout: {
      inline: '',
      banner: 'sl-alert--banner',
    },
  },
  defaultVariants: {
    tone: 'info',
    layout: 'inline',
  },
});

const ALERT_ICONS: Readonly<Record<AlertTone, LucideIcon>> = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  danger: AlertCircle,
};

export interface AlertProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'title'>, VariantProps<typeof alertVariants> {
  /** Colour and default icon. `warning` and `danger` use role `alert`; the others role `status`. */
  readonly tone?: AlertTone;
  /** Replaces the tone's icon. */
  readonly icon?: LucideIcon;
  /** Bold first line. */
  readonly title?: ReactNode;
  /** Button or link shown at the end, such as "Review". */
  readonly action?: ReactNode;
  /** Shows a dismiss button that runs this. Hide the alert yourself. */
  readonly onDismiss?: () => void;
  /** Message text. */
  readonly children?: ReactNode;
}

export const Alert = forwardRef<HTMLDivElement, AlertProps>(function Alert(
  {
    tone = 'info',
    layout = 'inline',
    icon,
    title,
    action,
    onDismiss,
    className,
    children,
    ...rest
  },
  ref,
) {
  const { t } = useMessages();
  const IconComponent = icon ?? ALERT_ICONS[tone];

  return (
    <div
      ref={ref}
      role={tone === 'danger' || tone === 'warning' ? 'alert' : 'status'}
      className={alertVariants({
        tone,
        layout,
        ...(className !== undefined ? { className } : {}),
      })}
      {...rest}
    >
      <span className="sl-alert__icon" aria-hidden="true">
        <Icon icon={IconComponent} size="sm" />
      </span>
      <div className="sl-alert__content">
        {title !== undefined && <div className="sl-alert__title">{title}</div>}
        {children !== undefined && <div className="sl-alert__desc">{children}</div>}
      </div>
      {(action || onDismiss) && (
        <div className="sl-alert__actions">
          {action}
          {onDismiss && (
            <IconButton
              icon={X}
              label={t('action.dismiss')}
              variant="text"
              size="sm"
              onClick={onDismiss}
            />
          )}
        </div>
      )}
    </div>
  );
});

Alert.displayName = 'Alert';

export type BannerProps = Omit<AlertProps, 'layout'>;

export const Banner = forwardRef<HTMLDivElement, BannerProps>(function Banner(props, ref) {
  return <Alert ref={ref} layout="banner" {...props} />;
});

Banner.displayName = 'Banner';
