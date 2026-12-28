import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X, type LucideIcon } from 'lucide-react';
import { Icon } from '../foundations/Icon.js';
import { useMessages } from '../foundations/MessagesContext.js';
import { Text } from '../foundations/Text.js';
import { cx } from '../lib/variants.js';
import { Button } from './Button.js';
import { IconButton } from './IconButton.js';

export type ToastTone = 'info' | 'success' | 'warning' | 'danger';

export interface ToastAction {
  /** Button text, such as "Undo". */
  readonly label: string;
  /** Runs when the button is pressed. The toast then closes. */
  readonly onAction: () => void;
}

export interface ToastOptions {
  /** Main line of the toast. */
  readonly title: string;
  /** Second, muted line. */
  readonly description?: string;
  /** Colour and icon. Defaults to `info`. `danger` is announced right away. */
  readonly tone?: ToastTone;
  /**
   * Auto-dismiss timeout in ms. Defaults to 4500 (7000 when action is provided). Set 0 to persist.
   * The countdown pauses while the pointer is over the toasts or focus is inside them.
   */
  readonly durationMs?: number;
  /** One button in the toast, such as Undo. */
  readonly action?: ToastAction;
}

export interface ToastEntry extends ToastOptions {
  readonly id: string;
  readonly tone: ToastTone;
}

export interface ToastController {
  show(options: ToastOptions): string;
  dismiss(id: string): void;
  clear(): void;
  saved(onUndo?: () => void): string;
  deleted(onUndo?: () => void): string;
  copied(): string;
}

const noopController: ToastController = {
  show: () => '',
  dismiss: () => {},
  clear: () => {},
  saved: () => '',
  deleted: () => '',
  copied: () => '',
};

const ToastContext = createContext<ToastController>(noopController);

const TONE_ICONS: Readonly<Record<ToastTone, LucideIcon>> = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  danger: AlertCircle,
};

export interface ToastProviderProps {
  /** Most toasts shown at once. The oldest goes when a new one would pass this. */
  readonly maxVisible?: number;
  /** Your app. Call `useToast()` anywhere inside it. */
  readonly children: ReactNode;
}

interface ToastTimer {
  /** Time left before the toast closes itself, in milliseconds. */
  remaining: number;
  /** When the current countdown started. */
  startedAt: number;
  /** The running timeout, or undefined while paused. */
  handle?: ReturnType<typeof setTimeout> | undefined;
}

export function ToastProvider({ maxVisible = 4, children }: ToastProviderProps) {
  const { t } = useMessages();
  const [queue, setQueue] = useState<ToastEntry[]>([]);
  const timers = useRef<Map<string, ToastTimer>>(new Map());
  const counter = useRef(0);
  // Timers stop while the pointer is over the toasts or focus is inside them, so people
  // have time to read a toast and reach its action (WCAG 2.2.1).
  const hovered = useRef(false);
  const focused = useRef(false);
  const paused = useRef(false);

  const dismiss = useCallback((id: string) => {
    const timer = timers.current.get(id);
    if (timer) {
      if (timer.handle !== undefined) clearTimeout(timer.handle);
      timers.current.delete(id);
    }
    setQueue((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const start = useCallback(
    (id: string, timer: ToastTimer) => {
      timer.startedAt = Date.now();
      timer.handle = setTimeout(() => dismiss(id), timer.remaining);
    },
    [dismiss],
  );

  const syncPaused = useCallback(() => {
    const next = hovered.current || focused.current;
    if (next === paused.current) return;
    paused.current = next;
    for (const [id, timer] of timers.current) {
      if (next) {
        if (timer.handle === undefined) continue;
        clearTimeout(timer.handle);
        timer.handle = undefined;
        timer.remaining = Math.max(0, timer.remaining - (Date.now() - timer.startedAt));
      } else {
        start(id, timer);
      }
    }
  }, [start]);

  const clear = useCallback(() => {
    for (const timer of timers.current.values()) {
      if (timer.handle !== undefined) clearTimeout(timer.handle);
    }
    timers.current.clear();
    setQueue([]);
  }, []);

  useEffect(() => clear, [clear]);

  // A focused Dismiss or action button that is removed fires no blur in Chromium, and the
  // pointer can be left over a viewport that has emptied. Settle both whenever the toasts change.
  const viewportRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    if (focused.current && !viewport.contains(viewport.ownerDocument.activeElement)) {
      focused.current = false;
    }
    if (queue.length === 0) hovered.current = false;
    syncPaused();
  }, [queue, syncPaused]);

  const show = useCallback(
    (options: ToastOptions): string => {
      counter.current += 1;
      const id = `sl-toast-${counter.current}`;
      const tone: ToastTone = options.tone ?? 'info';
      const entry: ToastEntry = { ...options, id, tone };
      setQueue((prev) => [...prev.slice(-(maxVisible - 1)), entry]);

      const duration = options.durationMs ?? (options.action ? 7000 : 4500);
      if (duration > 0) {
        const timer: ToastTimer = { remaining: duration, startedAt: Date.now() };
        timers.current.set(id, timer);
        if (!paused.current) start(id, timer);
      }
      return id;
    },
    [start, maxVisible],
  );

  const controller = useMemo<ToastController>(
    () => ({
      show,
      dismiss,
      clear,
      saved(onUndo) {
        return show({
          title: t('status.saved'),
          tone: 'success',
          ...(onUndo ? { action: { label: t('action.undo'), onAction: onUndo } } : {}),
        });
      },
      deleted(onUndo) {
        return show({
          title: t('status.deleted'),
          tone: 'info',
          ...(onUndo ? { action: { label: t('action.undo'), onAction: onUndo } } : {}),
        });
      },
      copied() {
        return show({ title: t('status.copied'), tone: 'success' });
      },
    }),
    [show, dismiss, clear, t],
  );

  return (
    <ToastContext.Provider value={controller}>
      {children}
      <div
        ref={viewportRef}
        className="sl-toast-viewport"
        role="region"
        aria-label={t('a11y.notifications')}
        aria-live="polite"
        onPointerEnter={() => {
          hovered.current = true;
          syncPaused();
        }}
        onPointerLeave={() => {
          hovered.current = false;
          syncPaused();
        }}
        onFocus={() => {
          focused.current = true;
          syncPaused();
        }}
        onBlur={(event) => {
          if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
          focused.current = false;
          syncPaused();
        }}
      >
        {queue.map((item) => (
          <div
            key={item.id}
            role={item.tone === 'danger' ? 'alert' : 'status'}
            className={cx('sl-toast', `sl-toast--${item.tone}`)}
          >
            <Icon icon={TONE_ICONS[item.tone]} size="sm" tone={item.tone} />
            <div className="sl-toast__body">
              <Text variant="label" weight="semibold">
                {item.title}
              </Text>
              {item.description && (
                <Text variant="caption" tone="muted">
                  {item.description}
                </Text>
              )}
            </div>
            <div className="sl-toast__actions">
              {item.action && (
                <Button
                  variant="text"
                  size="sm"
                  onClick={() => {
                    item.action?.onAction();
                    dismiss(item.id);
                  }}
                >
                  {item.action.label}
                </Button>
              )}
              <IconButton
                icon={X}
                label={t('action.dismiss')}
                variant="text"
                size="sm"
                onClick={() => dismiss(item.id)}
              />
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

ToastProvider.displayName = 'ToastProvider';

export function useToast(): ToastController {
  return useContext(ToastContext);
}
