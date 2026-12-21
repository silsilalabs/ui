import { act, render, renderHook, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useDisclosure, useFocusTrap, useMediaQuery } from '../src/hooks/index.js';
import { Select } from '../src/index.js';

type Listener = (event: MediaQueryListEvent) => void;

function installMatchMedia(initial: Record<string, boolean>) {
  const state = { ...initial };
  const listeners = new Map<string, Set<Listener>>();
  const original = window.matchMedia;
  window.matchMedia = ((query: string) => ({
    get matches() {
      return state[query] ?? false;
    },
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: (_: string, fn: Listener) => {
      if (!listeners.has(query)) listeners.set(query, new Set());
      listeners.get(query)!.add(fn);
    },
    removeEventListener: (_: string, fn: Listener) => listeners.get(query)?.delete(fn),
    dispatchEvent: () => false,
  })) as typeof window.matchMedia;
  return {
    set(query: string, matches: boolean) {
      state[query] = matches;
      for (const fn of listeners.get(query) ?? []) fn({ matches } as MediaQueryListEvent);
    },
    listenerCount: (query: string) => listeners.get(query)?.size ?? 0,
    restore: () => {
      window.matchMedia = original;
    },
  };
}

describe('useMediaQuery', () => {
  let mm: ReturnType<typeof installMatchMedia> | undefined;
  afterEach(() => mm?.restore());

  it('reads the current match and follows changes', () => {
    mm = installMatchMedia({ '(max-width: 639px)': true });
    const { result, unmount } = renderHook(() => useMediaQuery('(max-width: 639px)'));
    expect(result.current).toBe(true);
    act(() => mm!.set('(max-width: 639px)', false));
    expect(result.current).toBe(false);
    unmount();
    expect(mm.listenerCount('(max-width: 639px)')).toBe(0);
  });

  it('falls back to defaultValue when matchMedia is missing', () => {
    const original = window.matchMedia;
    // @ts-expect-error simulate an environment without matchMedia
    delete window.matchMedia;
    try {
      const { result } = renderHook(() => useMediaQuery('(hover: hover)', { defaultValue: true }));
      expect(result.current).toBe(true);
    } finally {
      window.matchMedia = original;
    }
  });
});

describe('useDisclosure', () => {
  it('opens, closes and toggles when uncontrolled', () => {
    const { result } = renderHook(() => useDisclosure());
    expect(result.current.isOpen).toBe(false);
    act(() => result.current.open());
    expect(result.current.isOpen).toBe(true);
    act(() => result.current.toggle());
    expect(result.current.isOpen).toBe(false);
    act(() => result.current.setOpen(true));
    act(() => result.current.close());
    expect(result.current.isOpen).toBe(false);
  });

  it('follows a controlled value and reports changes', () => {
    const onOpenChange = vi.fn();
    const { result, rerender } = renderHook(
      ({ open }: { open: boolean }) => useDisclosure({ isOpen: open, onOpenChange }),
      { initialProps: { open: false } },
    );
    act(() => result.current.toggle());
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(result.current.isOpen).toBe(false);
    rerender({ open: true });
    expect(result.current.isOpen).toBe(true);
  });

  it('wires aria-expanded and aria-controls to the region', async () => {
    function Demo() {
      const d = useDisclosure({ defaultOpen: false });
      return (
        <>
          <button type="button" {...d.triggerProps}>
            More
          </button>
          <div {...d.contentProps}>Details</div>
        </>
      );
    }
    render(<Demo />);
    const button = screen.getByRole('button', { name: 'More' });
    expect(button).toHaveAttribute('aria-expanded', 'false');
    const region = document.getElementById(button.getAttribute('aria-controls')!);
    expect(region).not.toBeVisible();
    await userEvent.click(button);
    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(region).toBeVisible();
  });
});

describe('useFocusTrap', () => {
  function Trap({ onEscape }: { onEscape?: () => void }) {
    const [open, setOpen] = useState(false);
    const ref = useFocusTrap<HTMLDivElement>({
      enabled: open,
      onEscape: () => {
        onEscape?.();
        setOpen(false);
      },
    });
    return (
      <>
        <button type="button" onClick={() => setOpen(true)}>
          Open
        </button>
        {open && (
          <div ref={ref} role="dialog" aria-modal="true" aria-label="Trap">
            <button type="button">First</button>
            <button type="button" disabled>
              Disabled
            </button>
            <button type="button">Last</button>
          </div>
        )}
        <button type="button">Outside</button>
      </>
    );
  }

  it('moves focus in, wraps Tab both ways, closes on Escape and restores focus', async () => {
    const user = userEvent.setup();
    const onEscape = vi.fn();
    render(<Trap onEscape={onEscape} />);
    const opener = screen.getByRole('button', { name: 'Open' });
    await user.click(opener);
    expect(screen.getByRole('button', { name: 'First' })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Last' })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'First' })).toHaveFocus();
    await user.tab({ shift: true });
    expect(screen.getByRole('button', { name: 'Last' })).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(onEscape).toHaveBeenCalledOnce();
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(opener).toHaveFocus();
  });

  it('skips controls hidden with CSS when moving focus in and wrapping', async () => {
    const user = userEvent.setup();
    function HiddenTrap() {
      const ref = useFocusTrap<HTMLDivElement>();
      return (
        <div ref={ref} role="dialog" aria-label="Hidden trap">
          <div style={{ display: 'none' }}>
            <button type="button">Gone</button>
          </div>
          <button type="button" style={{ visibility: 'hidden' }}>
            Invisible
          </button>
          <button type="button">Visible</button>
          <button type="button">Other</button>
        </div>
      );
    }
    render(<HiddenTrap />);
    expect(screen.getByRole('button', { name: 'Visible' })).toHaveFocus();
    await user.tab({ shift: true });
    expect(screen.getByRole('button', { name: 'Other' })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Visible' })).toHaveFocus();
  });

  it('lets a Select inside the trap open and be used with the keyboard', async () => {
    const user = userEvent.setup();
    function SelectTrap() {
      const [value, setValue] = useState<string | null>(null);
      const ref = useFocusTrap<HTMLDivElement>();
      return (
        <div ref={ref} role="dialog" aria-modal="true" aria-label="Custom overlay">
          <Select
            label="Category"
            options={[
              { value: 'groceries', label: 'Groceries' },
              { value: 'dining', label: 'Dining' },
            ]}
            value={value}
            onChange={setValue}
          />
          <p>Picked: {value ?? 'none'}</p>
          <button type="button">Done</button>
        </div>
      );
    }
    render(<SelectTrap />);
    const trigger = screen.getByRole('button', { name: /Category/ });
    expect(trigger).toHaveFocus();
    await user.keyboard('{ArrowDown}');
    const listbox = await screen.findByRole('listbox');
    await waitFor(() => expect(listbox.contains(document.activeElement)).toBe(true));
    await user.keyboard('{ArrowDown}');
    await waitFor(() =>
      expect(within(listbox).getByRole('option', { name: 'Dining' })).toHaveFocus(),
    );
    await user.keyboard('{Enter}');
    await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument());
    expect(screen.getByText('Picked: dining')).toBeInTheDocument();
    // react-aria returns focus to the trigger after the list closes.
    await waitFor(() => expect(trigger).toHaveFocus());
  });
});
