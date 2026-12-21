import type { Ref, RefCallback, RefObject } from 'react';

/**
 * Reads a `--sl-*` duration token (for example `--sl-duration-feedback`) from the
 * element's computed style and returns it in milliseconds. Returns `undefined` when
 * the token is missing or not a time, such as during server rendering or before the
 * library CSS has loaded.
 */
export function readDurationToken(element: Element | null, name: string): number | undefined {
  if (!element || typeof getComputedStyle !== 'function') return undefined;
  const raw = getComputedStyle(element).getPropertyValue(name).trim();
  const match = /^(-?\d*\.?\d+)(ms|s)$/.exec(raw);
  if (!match) return undefined;
  const amount = Number(match[1]);
  return match[2] === 's' ? amount * 1000 : amount;
}

/** Reads a `--sl-*` colour token as the browser computed it, or `undefined`. */
export function readColorToken(element: Element | null, name: string): string | undefined {
  if (!element || typeof getComputedStyle !== 'function') return undefined;
  const raw = getComputedStyle(element).getPropertyValue(name).trim();
  return raw === '' ? undefined : raw;
}

/**
 * Sets every ref in the list, for components that need their own ref as well.
 * Cleanup functions returned by React 19 callback refs are kept and run together.
 */
export function mergeRefs<T>(...refs: ReadonlyArray<Ref<T> | undefined>): RefCallback<T> {
  return (value) => {
    const cleanups: Array<() => void> = [];
    for (const ref of refs) {
      if (typeof ref === 'function') {
        const cleanup = ref(value);
        cleanups.push(typeof cleanup === 'function' ? cleanup : () => ref(null));
      } else if (ref) {
        (ref as RefObject<T | null>).current = value;
        cleanups.push(() => {
          (ref as RefObject<T | null>).current = null;
        });
      }
    }
    return () => {
      for (const cleanup of cleanups) cleanup();
    };
  };
}
