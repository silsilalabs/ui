import {
  forwardRef,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type TouchEvent,
} from 'react';
import { ArrowDown } from 'lucide-react';
import { Icon } from '../foundations/Icon.js';
import { useMessages } from '../foundations/MessagesContext.js';
import { cx } from '../lib/variants.js';
import { Spinner } from './Spinner.js';

export interface PullToRefreshProps extends HTMLAttributes<HTMLDivElement> {
  /** Runs when people pull far enough and let go. The spinner shows until it settles. */
  readonly onRefresh: () => Promise<unknown> | void;
  /** Pull distance in pixels that triggers a refresh. Defaults to 72. */
  readonly threshold?: number;
  /** Turns off pulling and the Refresh button. */
  readonly disabled?: boolean;
}

/**
 * Wraps a scrolling list so that pulling down from the top on a touch screen
 * refreshes it. A "Refresh" button, shown when focused by keyboard, gives the same
 * action to people who do not use touch.
 */
export const PullToRefresh = forwardRef<HTMLDivElement, PullToRefreshProps>(function PullToRefresh(
  {
    onRefresh,
    threshold = 72,
    disabled = false,
    className,
    children,
    onTouchStart,
    onTouchMove,
    onTouchEnd,
    ...rest
  },
  ref,
) {
  const { t } = useMessages();
  const start = useRef<number | null>(null);
  const [pull, setPull] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const refresh = async () => {
    if (refreshing) return;
    setRefreshing(true);
    try {
      await onRefresh();
    } finally {
      setRefreshing(false);
      setPull(0);
    }
  };

  const atTop = (element: HTMLElement) => element.scrollTop <= 0;

  const handleStart = (event: TouchEvent<HTMLDivElement>) => {
    onTouchStart?.(event);
    if (disabled || refreshing || !atTop(event.currentTarget)) return;
    start.current = event.touches[0]?.clientY ?? null;
  };

  const handleMove = (event: TouchEvent<HTMLDivElement>) => {
    onTouchMove?.(event);
    if (start.current === null) return;
    const distance = (event.touches[0]?.clientY ?? start.current) - start.current;
    // Resist the pull so it feels elastic, and stop it from scrolling the page.
    setPull(distance > 0 ? Math.min(distance * 0.5, threshold * 1.5) : 0);
  };

  const handleEnd = (event: TouchEvent<HTMLDivElement>) => {
    onTouchEnd?.(event);
    if (start.current === null) return;
    start.current = null;
    if (pull >= threshold) void refresh();
    else setPull(0);
  };

  const ready = pull >= threshold;
  const offset = refreshing ? threshold : pull;

  return (
    <div
      {...rest}
      ref={ref}
      className={cx('sl-pull-to-refresh', className)}
      onTouchStart={handleStart}
      onTouchMove={handleMove}
      onTouchEnd={handleEnd}
      aria-busy={refreshing || undefined}
      style={{ '--sl-pull-offset': `${offset}px`, ...rest.style } as CSSProperties}
    >
      <button
        type="button"
        className="sl-visually-hidden sl-visually-hidden--focusable sl-pull-to-refresh__button"
        onClick={() => void refresh()}
        disabled={disabled || refreshing}
      >
        {t('action.refresh')}
      </button>
      <div
        className={cx(
          'sl-pull-to-refresh__indicator',
          ready && 'sl-pull-to-refresh__indicator--ready',
        )}
        aria-hidden="true"
      >
        {refreshing ? <Spinner size="sm" decorative /> : <Icon icon={ArrowDown} size="sm" />}
      </div>
      <span className="sl-visually-hidden" role="status">
        {refreshing ? t('loading.refreshing') : ''}
      </span>
      <div className="sl-pull-to-refresh__content">{children}</div>
    </div>
  );
});

PullToRefresh.displayName = 'PullToRefresh';
