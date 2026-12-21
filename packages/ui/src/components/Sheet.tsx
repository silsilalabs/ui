import { forwardRef, lazy, Suspense, type ReactNode } from 'react';
import { useHasOpened } from '../lib/useHasOpened.js';

export interface SheetProps {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly title?: ReactNode;
  readonly description?: ReactNode;
  readonly size?: 'sm' | 'md' | 'lg';
  readonly dismissable?: boolean;
  readonly footer?: ReactNode;
  readonly className?: string;
  /** id of the dialog element, e.g. for a trigger's aria-controls. */
  readonly id?: string;
  readonly children: ReactNode;
}

const SheetImpl = lazy(() => import('./SheetImpl.js'));

/**
 * Loads the sheet's overlay code ahead of the first open, for example when the
 * pointer rests on the button that opens it. Optional: the sheet loads it itself.
 */
export function preloadSheet(): Promise<unknown> {
  return import('./SheetImpl.js');
}

/**
 * Responsive sheet: bottom sheet on phone (<640px), side drawer on desktop. The overlay code (focus trap, scroll lock, positioning) loads the first time
 * `open` turns true, so screens that never open it don't pay for it.
 */
export const Sheet = forwardRef<HTMLDivElement, SheetProps>(function Sheet(props, ref) {
  const mounted = useHasOpened(props.open);
  if (!mounted) return null;
  return (
    <Suspense fallback={null}>
      <SheetImpl ref={ref} {...props} />
    </Suspense>
  );
});

Sheet.displayName = 'Sheet';
