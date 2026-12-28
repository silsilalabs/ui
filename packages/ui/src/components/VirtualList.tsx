import {
  forwardRef,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
  type UIEvent,
} from 'react';
import { useMessages } from '../foundations/MessagesContext.js';
import { mergeRefs } from '../lib/cssTokens.js';
import { cx } from '../lib/variants.js';
import { Spinner } from './Spinner.js';

const useIsomorphicLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export interface VirtualListProps<T> extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** All rows, including those not drawn yet. */
  readonly items: readonly T[];
  /** Stable key for each item. */
  readonly getKey: (item: T, index: number) => string;
  /** Draws one row's content. */
  readonly renderItem: (item: T, index: number) => ReactNode;
  /** Height of one row in pixels. Rows must all be this tall. */
  readonly itemHeight: number;
  /** Height of the scrolling box. Defaults to `24rem`. */
  readonly height?: CSSProperties['blockSize'];
  /** Rows drawn above and below the visible ones, so fast scrolling stays smooth. */
  readonly overscan?: number;
  /** Called once when the reader nears the end, to load more (infinite scroll). */
  readonly onEndReached?: () => void;
  /** Rows from the end at which `onEndReached` fires. Defaults to 5. */
  readonly endReachedThreshold?: number;
  /** Shows a loading row at the end while more items load. */
  readonly loadingMore?: boolean;
  /** Shown when `items` is empty. */
  readonly emptyState?: ReactNode;
  /** Accessible name for the list. */
  readonly 'aria-label'?: string;
}

/**
 * Long list that only draws the rows in view, for thousands of transactions or log
 * lines. Rows share one height. Pass `onEndReached` and `loadingMore` for infinite
 * scroll. Every row stays reachable: screen readers hear the full count and each
 * row's position.
 */
function VirtualListInner<T>(
  {
    items,
    getKey,
    renderItem,
    itemHeight,
    height = '24rem',
    overscan = 6,
    onEndReached,
    endReachedThreshold = 5,
    loadingMore = false,
    emptyState,
    className,
    style,
    onScroll,
    ...rest
  }: VirtualListProps<T>,
  ref: React.ForwardedRef<HTMLDivElement>,
) {
  const { t } = useMessages();
  const own = useRef<HTMLDivElement | null>(null);
  const setRef = useMemo(() => mergeRefs(ref, own), [ref]);
  const [scrollTop, setScrollTop] = useState(0);
  const [viewport, setViewport] = useState(0);

  useIsomorphicLayoutEffect(() => {
    const element = own.current;
    if (!element) return;
    const measure = () => setViewport(element.clientHeight);
    measure();
    if (typeof ResizeObserver !== 'function') return;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // Without a measured box (server rendering, tests), draw a first screenful.
  const visibleCount = viewport > 0 ? Math.ceil(viewport / itemHeight) : 20;
  const first = Math.max(0, Math.floor(scrollTop / itemHeight) - overscan);
  const last = Math.min(items.length, Math.floor(scrollTop / itemHeight) + visibleCount + overscan);

  const endFired = useRef(false);
  useEffect(() => {
    endFired.current = false;
  }, [items.length]);
  useEffect(() => {
    if (!onEndReached || loadingMore || endFired.current || items.length === 0) return;
    if (last >= items.length - endReachedThreshold) {
      endFired.current = true;
      onEndReached();
    }
  }, [last, items.length, endReachedThreshold, onEndReached, loadingMore]);

  const handleScroll = useCallback(
    (event: UIEvent<HTMLDivElement>) => {
      setScrollTop(event.currentTarget.scrollTop);
      onScroll?.(event);
    },
    [onScroll],
  );

  const total = items.length + (loadingMore ? 1 : 0);

  return (
    <div
      {...rest}
      ref={setRef}
      className={cx('sl-virtual-list', className)}
      style={{ blockSize: height, ...style }}
      onScroll={handleScroll}
      tabIndex={rest.tabIndex ?? 0}
      role="list"
      aria-busy={loadingMore || undefined}
    >
      {items.length === 0 && !loadingMore ? (
        <div role="listitem" className="sl-virtual-list__empty">
          {emptyState}
        </div>
      ) : (
        <div className="sl-virtual-list__spacer" style={{ blockSize: total * itemHeight }}>
          {items.slice(first, last).map((item, offset) => {
            const index = first + offset;
            return (
              <div
                key={getKey(item, index)}
                role="listitem"
                aria-setsize={total}
                aria-posinset={index + 1}
                className="sl-virtual-list__row"
                style={{ insetBlockStart: index * itemHeight, blockSize: itemHeight }}
              >
                {renderItem(item, index)}
              </div>
            );
          })}
          {loadingMore && (
            <div
              role="listitem"
              aria-setsize={total}
              aria-posinset={total}
              className="sl-virtual-list__row sl-virtual-list__loading"
              style={{ insetBlockStart: items.length * itemHeight, blockSize: itemHeight }}
            >
              <Spinner size="sm" label={t('loading.default')} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export const VirtualList = forwardRef(VirtualListInner) as (<T>(
  props: VirtualListProps<T> & { ref?: React.Ref<HTMLDivElement> },
) => ReturnType<typeof VirtualListInner>) & { displayName?: string };

VirtualList.displayName = 'VirtualList';
