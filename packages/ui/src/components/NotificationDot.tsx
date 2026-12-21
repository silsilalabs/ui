import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { useMessages } from '../foundations/MessagesContext.js';
import { cx } from '../lib/variants.js';

export interface NotificationDotProps extends HTMLAttributes<HTMLSpanElement> {
  /** The icon or control the dot sits on. */
  readonly children: ReactNode;
  /** Number of new items. A count shows as a number; leave it out for a plain dot. */
  readonly count?: number;
  /** Show the dot even without a count. Defaults to `true` when `count` is not given. */
  readonly show?: boolean;
  /** Highest number shown before "N+". Defaults to 99. */
  readonly max?: number;
  /**
   * Text for screen readers. Defaults to the "{count} new notifications" message.
   * Also add it to the control's own name if the control is what gets focus.
   */
  readonly label?: string;
}

/** Small dot or count on the corner of an icon, such as unread notifications. */
export const NotificationDot = forwardRef<HTMLSpanElement, NotificationDotProps>(
  function NotificationDot({ children, count, show, max = 99, label, className, ...rest }, ref) {
    const { t } = useMessages();
    const visible = show ?? (count === undefined ? true : count > 0);
    const text = count === undefined ? undefined : count > max ? `${max}+` : String(count);
    const srLabel = label ?? t('a11y.newNotifications', { count: count ?? 1 });
    return (
      <span ref={ref} className={cx('sl-notification-dot', className)} {...rest}>
        {children}
        {visible && (
          <span
            className={cx(
              'sl-notification-dot__badge',
              text !== undefined && 'sl-notification-dot__badge--count',
            )}
          >
            {text !== undefined && <span aria-hidden="true">{text}</span>}
            <span className="sl-visually-hidden">{srLabel}</span>
          </span>
        )}
      </span>
    );
  },
);

NotificationDot.displayName = 'NotificationDot';
