import { useEffect, useRef, type RefObject } from 'react';

export interface UseFocusTrapOptions {
  /** Turn the trap on or off. Defaults to `true`. */
  readonly enabled?: boolean;
  /** Move focus into the container when the trap turns on. Defaults to `true`. */
  readonly autoFocus?: boolean;
  /** Return focus to the element that had it before the trap turned on. Defaults to `true`. */
  readonly restoreFocus?: boolean;
  /** Called when Escape is pressed inside the container. */
  readonly onEscape?: () => void;
}

const FOCUSABLE = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'iframe',
  'audio[controls]',
  'video[controls]',
  '[contenteditable]:not([contenteditable="false"])',
  '[tabindex]',
].join(',');

/** Focusable, tabbable elements inside `container`, in DOM order. */
export function getTabbableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => {
    if (el.tabIndex < 0) return false;
    if (el.hasAttribute('inert') || el.closest('[inert]')) return false;
    if (el.closest('[hidden]')) return false;
    return true;
  });
}

/**
 * Keep keyboard focus inside a container (Tab and Shift+Tab wrap around).
 * Use it for custom overlays that are not built on react-aria, which already traps focus
 * in Dialog, Sheet and Popover.
 *
 * ```tsx
 * const ref = useFocusTrap<HTMLDivElement>({ enabled: open, onEscape: close });
 * return <div ref={ref} role="dialog" aria-modal="true">…</div>;
 * ```
 */
export function useFocusTrap<T extends HTMLElement = HTMLElement>(
  options: UseFocusTrapOptions = {},
): RefObject<T | null> {
  const { enabled = true, autoFocus = true, restoreFocus = true, onEscape } = options;
  const ref = useRef<T | null>(null);
  const onEscapeRef = useRef(onEscape);
  onEscapeRef.current = onEscape;

  useEffect(() => {
    const container = ref.current;
    if (!enabled || !container) return;

    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    if (autoFocus && !container.contains(document.activeElement)) {
      const [first] = getTabbableElements(container);
      if (first) {
        first.focus();
      } else {
        if (!container.hasAttribute('tabindex')) container.setAttribute('tabindex', '-1');
        container.focus();
      }
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && onEscapeRef.current) {
        event.stopPropagation();
        onEscapeRef.current();
        return;
      }
      if (event.key !== 'Tab') return;
      const tabbable = getTabbableElements(container);
      if (tabbable.length === 0) {
        event.preventDefault();
        return;
      }
      const first = tabbable[0]!;
      const last = tabbable[tabbable.length - 1]!;
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !container.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !container.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    };

    const onFocusIn = (event: FocusEvent) => {
      if (event.target instanceof Node && !container.contains(event.target)) {
        const [first] = getTabbableElements(container);
        (first ?? container).focus();
      }
    };

    container.addEventListener('keydown', onKeyDown);
    document.addEventListener('focusin', onFocusIn);
    return () => {
      container.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('focusin', onFocusIn);
      if (restoreFocus && previouslyFocused && previouslyFocused.isConnected) {
        previouslyFocused.focus();
      }
    };
  }, [enabled, autoFocus, restoreFocus]);

  return ref;
}
