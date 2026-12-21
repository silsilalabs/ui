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

/** True when CSS hides `el` (display: none on it or an ancestor, or visibility: hidden). */
function isHiddenByCss(el: HTMLElement): boolean {
  const view = el.ownerDocument.defaultView;
  if (!view) return false;
  if (view.getComputedStyle(el).visibility === 'hidden') return true;
  for (let node: HTMLElement | null = el; node; node = node.parentElement) {
    if (view.getComputedStyle(node).display === 'none') return true;
  }
  return false;
}

/** Focusable, tabbable, visible elements inside `container`, in DOM order. */
export function getTabbableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => {
    if (el.tabIndex < 0) return false;
    if (el.hasAttribute('inert') || el.closest('[inert]')) return false;
    if (el.closest('[hidden]')) return false;
    if (isHiddenByCss(el)) return false;
    return true;
  });
}

/**
 * Layers that may take focus while a trap is on: react-aria's top layer (toasts) and
 * anything added to the page after the trap turned on, such as a Select's option list
 * or a child dialog portalled out of the container.
 */
function isInLaterLayer(target: Node, addedRoots: ReadonlySet<Node>): boolean {
  if (target instanceof Element && target.closest('[data-react-aria-top-layer]')) return true;
  for (let node: Node | null = target; node; node = node.parentNode) {
    if (addedRoots.has(node)) return true;
  }
  return false;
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

    // Overlays opened from inside the trap (Select, ComboBox, DatePicker, a nested
    // Dialog) portal their content outside the container. Remember every node added
    // after the trap turned on, so focus may move into them.
    const addedRoots = new Set<Node>();
    const track = (records: readonly MutationRecord[]) => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (!container.contains(node)) addedRoots.add(node);
        }
        for (const node of record.removedNodes) addedRoots.delete(node);
      }
    };
    const observer = typeof MutationObserver === 'undefined' ? null : new MutationObserver(track);
    observer?.observe(document.body, { childList: true, subtree: true });

    const onFocusIn = (event: FocusEvent) => {
      const target = event.target;
      if (!(target instanceof Node) || container.contains(target)) return;
      // An overlay often mounts and takes focus in the same task, before the
      // observer's callback runs, so read pending records first.
      if (observer) track(observer.takeRecords());
      if (isInLaterLayer(target, addedRoots)) return;
      const [first] = getTabbableElements(container);
      (first ?? container).focus();
    };

    container.addEventListener('keydown', onKeyDown);
    document.addEventListener('focusin', onFocusIn);
    return () => {
      observer?.disconnect();
      container.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('focusin', onFocusIn);
      if (restoreFocus && previouslyFocused && previouslyFocused.isConnected) {
        previouslyFocused.focus();
      }
    };
  }, [enabled, autoFocus, restoreFocus]);

  return ref;
}
