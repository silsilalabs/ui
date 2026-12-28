import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Icon } from '../foundations/Icon.js';
import { cx } from '../lib/variants.js';

export interface TimelineItem {
  readonly id: string;
  readonly title: ReactNode;
  readonly description?: ReactNode;
  /** When it happened, already formatted, such as "Today, 9:41". */
  readonly time?: ReactNode;
  /** Machine-readable time for the `<time>` element, such as an ISO date. */
  readonly dateTime?: string;
  /** Icon in the marker dot. */
  readonly icon?: LucideIcon;
  /** Colour of the marker. Defaults to `neutral`. */
  readonly tone?: 'neutral' | 'primary' | 'success' | 'warning' | 'danger';
}

export interface TimelineProps extends Omit<HTMLAttributes<HTMLOListElement>, 'children'> {
  /** Events in the order they happened. */
  readonly items: readonly TimelineItem[];
  /** Name the list, such as "Order history". */
  readonly 'aria-label'?: string;
}

/** Events in order along a line, such as an order's history or a goal's progress. */
export const Timeline = forwardRef<HTMLOListElement, TimelineProps>(function Timeline(
  { items, className, ...rest },
  ref,
) {
  return (
    <ol ref={ref} className={cx('sl-timeline', className)} {...rest}>
      {items.map((item) => (
        <li
          key={item.id}
          className={cx('sl-timeline__item', `sl-timeline__item--${item.tone ?? 'neutral'}`)}
        >
          <span className="sl-timeline__marker" aria-hidden="true">
            {item.icon ? <Icon icon={item.icon} size="xs" /> : null}
          </span>
          <div className="sl-timeline__content">
            <div className="sl-timeline__title">{item.title}</div>
            {item.description !== undefined && (
              <div className="sl-timeline__desc">{item.description}</div>
            )}
            {item.time !== undefined && (
              <time
                className="sl-timeline__time"
                {...(item.dateTime ? { dateTime: item.dateTime } : {})}
              >
                {item.time}
              </time>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
});

Timeline.displayName = 'Timeline';
