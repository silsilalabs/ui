import { useCallback, useSyncExternalStore } from 'react';

export interface UseMediaQueryOptions {
  /**
   * Value used during server rendering and the first client render before hydration
   * finishes. Defaults to `false`.
   */
  readonly defaultValue?: boolean;
}

function canMatchMedia(): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function';
}

/**
 * Track a CSS media query, e.g. `useMediaQuery('(max-width: 639px)')`.
 * Safe to call during server rendering: it returns `defaultValue` until the browser can answer.
 */
export function useMediaQuery(query: string, options: UseMediaQueryOptions = {}): boolean {
  const { defaultValue = false } = options;

  const subscribe = useCallback(
    (onChange: () => void) => {
      if (!canMatchMedia()) return () => {};
      const list = window.matchMedia(query);
      list.addEventListener('change', onChange);
      return () => list.removeEventListener('change', onChange);
    },
    [query],
  );

  const getSnapshot = () => (canMatchMedia() ? window.matchMedia(query).matches : defaultValue);
  const getServerSnapshot = () => defaultValue;

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** `true` when the user asked the system to reduce motion. */
export function usePrefersReducedMotion(): boolean {
  return useMediaQuery('(prefers-reduced-motion: reduce)');
}

/** `true` when the system colour scheme is dark. */
export function usePrefersDarkScheme(): boolean {
  return useMediaQuery('(prefers-color-scheme: dark)');
}
