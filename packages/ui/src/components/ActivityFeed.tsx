import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Icon } from '../foundations/Icon.js';
import { Text } from '../foundations/Text.js';
import { cx } from '../lib/variants.js';

export interface ActivityFeedItem {
  readonly id: string;
  readonly title: ReactNode;
  readonly description?: ReactNode;
  /** When it happened, already formatted, such as "Today · 09:15". */
  readonly timestamp?: ReactNode;
  /** Icon in the round marker. */
  readonly icon?: LucideIcon;
  /** Custom marker content, used instead of `icon`. Hidden from screen readers. */
  readonly marker?: ReactNode;
  /** Shown at the end of the title row, such as an amount. */
  readonly trailing?: ReactNode;
}

export interface ActivityFeedProps extends HTMLAttributes<HTMLOListElement> {
  /** Events, newest first or in the order you want them read. */
  readonly items: readonly ActivityFeedItem[];
}

export const ActivityFeed = forwardRef<HTMLOListElement, ActivityFeedProps>(function ActivityFeed(
  { items, className, ...rest },
  ref,
) {
  return (
    <ol ref={ref} className={cx('sl-feed', className)} {...rest}>
      {items.map((item) => (
        <li key={item.id} className="sl-feed__item">
          <div className="sl-feed__marker" aria-hidden="true">
            {item.marker ?? (item.icon ? <Icon icon={item.icon} size="xs" /> : null)}
          </div>
          <div className="sl-feed__body">
            <div className="sl-feed__header">
              <Text as="span" variant="label" weight="semibold">
                {item.title}
              </Text>
              {item.trailing}
            </div>
            {item.description !== undefined && (
              <Text as="span" variant="label" tone="muted">
                {item.description}
              </Text>
            )}
            {item.timestamp !== undefined && (
              <Text as="span" variant="caption" tone="muted">
                {item.timestamp}
              </Text>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
});

ActivityFeed.displayName = 'ActivityFeed';
