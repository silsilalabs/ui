import { useEffect, useState } from 'react';

const PHONE_QUERY = '(max-width: 639px)';

function matches(query: string): boolean {
  return typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia(query).matches
    : false;
}

/** Tracks a media query. SSR-safe: returns false until mounted in a browser. */
export function useMatchMedia(query: string): boolean {
  const [value, setValue] = useState(() => matches(query));
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia(query);
    setValue(mq.matches);
    const handler = (event: MediaQueryListEvent) => setValue(event.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, [query]);
  return value;
}

/** True below the 640px phone breakpoint that Dialog, Sheet and ActionMenu use. */
export function useIsPhone(): boolean {
  return useMatchMedia(PHONE_QUERY);
}
