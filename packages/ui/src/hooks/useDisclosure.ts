import { useCallback, useId, useMemo, useState } from 'react';

export interface UseDisclosureOptions {
  /** Initial state when uncontrolled. */
  readonly defaultOpen?: boolean;
  /** Controlled open state. When set, `onOpenChange` must update it. */
  readonly isOpen?: boolean;
  readonly onOpenChange?: (isOpen: boolean) => void;
  /** Base id for the disclosed region. Defaults to a generated id. */
  readonly id?: string;
}

export interface Disclosure {
  readonly isOpen: boolean;
  open(): void;
  close(): void;
  toggle(): void;
  setOpen(isOpen: boolean): void;
  /** Spread on the button that shows and hides the region. */
  readonly triggerProps: {
    readonly 'aria-expanded': boolean;
    readonly 'aria-controls': string;
    readonly onClick: () => void;
  };
  /** Spread on the region that is shown and hidden. */
  readonly contentProps: {
    readonly id: string;
    readonly hidden: boolean;
  };
}

/**
 * Open/closed state for menus, sheets, dialogs and show-more regions.
 * Works controlled (`isOpen` + `onOpenChange`) or uncontrolled (`defaultOpen`).
 * Pass `isOpen` and `setOpen` to the `open` / `onOpenChange` props of Dialog and Sheet.
 */
export function useDisclosure(options: UseDisclosureOptions = {}): Disclosure {
  const { defaultOpen = false, isOpen: controlled, onOpenChange, id } = options;
  const [uncontrolled, setUncontrolled] = useState(defaultOpen);
  const isControlled = controlled !== undefined;
  const isOpen = isControlled ? controlled : uncontrolled;
  const generatedId = useId();
  const contentId = id ?? `sl-disclosure-${generatedId.replace(/:/g, '')}`;

  const setOpen = useCallback(
    (next: boolean) => {
      if (!isControlled) setUncontrolled(next);
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange],
  );

  const open = useCallback(() => setOpen(true), [setOpen]);
  const close = useCallback(() => setOpen(false), [setOpen]);
  const toggle = useCallback(() => setOpen(!isOpen), [setOpen, isOpen]);

  return useMemo(
    () => ({
      isOpen,
      open,
      close,
      toggle,
      setOpen,
      triggerProps: { 'aria-expanded': isOpen, 'aria-controls': contentId, onClick: toggle },
      contentProps: { id: contentId, hidden: !isOpen },
    }),
    [isOpen, open, close, toggle, setOpen, contentId],
  );
}
