import { forwardRef, lazy, Suspense, type ReactNode } from 'react';
import { useHasOpened } from '../lib/useHasOpened.js';

export interface DialogProps {
  readonly open: boolean;
  readonly onOpenChange: (open: boolean) => void;
  readonly title?: ReactNode;
  readonly description?: ReactNode;
  readonly size?: 'sm' | 'md' | 'lg';
  readonly role?: 'dialog' | 'alertdialog';
  readonly dismissable?: boolean;
  /** Keeps dialog centered instead of full-screen on phone (used by ConfirmDialog). */
  readonly compactOnPhone?: boolean;
  readonly footer?: ReactNode;
  readonly className?: string;
  /** id of the dialog element, e.g. for a trigger's aria-controls. */
  readonly id?: string;
  readonly children: ReactNode;
}

const DialogImpl = lazy(() => import('./DialogImpl.js'));

/**
 * Loads the dialog's overlay code ahead of the first open, for example when the
 * pointer rests on the button that opens it. Optional: the dialog loads it itself.
 */
export function preloadDialog(): Promise<unknown> {
  return import('./DialogImpl.js');
}

/**
 * Modal dialog. The overlay code (focus trap, scroll lock, positioning) loads the first time
 * `open` turns true, so screens that never open it don't pay for it.
 */
export const Dialog = forwardRef<HTMLDivElement, DialogProps>(function Dialog(props, ref) {
  const mounted = useHasOpened(props.open);
  if (!mounted) return null;
  return (
    <Suspense fallback={null}>
      <DialogImpl ref={ref} {...props} />
    </Suspense>
  );
});

Dialog.displayName = 'Dialog';
