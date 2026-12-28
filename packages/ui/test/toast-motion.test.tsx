import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { useEffect } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ToastProvider, useToast } from '../src/index.js';

function ShowOnMount({ durationMs }: { durationMs?: number }) {
  const toast = useToast();
  useEffect(() => {
    toast.show({ title: 'Saved', ...(durationMs !== undefined ? { durationMs } : {}) });
  }, [toast, durationMs]);
  return null;
}

describe('Toast timer', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  function setup() {
    render(
      <ToastProvider>
        <ShowOnMount durationMs={4000} />
      </ToastProvider>,
    );
    return screen.getByRole('region', { name: 'Notifications' });
  }

  it('closes by itself when nobody is near it', () => {
    setup();
    expect(screen.getByText('Saved')).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(4000));
    expect(screen.queryByText('Saved')).not.toBeInTheDocument();
  });

  it('pauses while the pointer is over it and keeps the time that was left', () => {
    const region = setup();
    act(() => vi.advanceTimersByTime(3000));
    fireEvent.pointerEnter(region);
    act(() => vi.advanceTimersByTime(20000));
    expect(screen.getByText('Saved')).toBeInTheDocument();
    fireEvent.pointerLeave(region);
    act(() => vi.advanceTimersByTime(900));
    expect(screen.getByText('Saved')).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(100));
    expect(screen.queryByText('Saved')).not.toBeInTheDocument();
  });

  it('pauses while focus is inside it', () => {
    setup();
    const dismiss = screen.getByRole('button', { name: 'Dismiss' });
    act(() => dismiss.focus());
    act(() => vi.advanceTimersByTime(20000));
    expect(screen.getByText('Saved')).toBeInTheDocument();
    act(() => dismiss.blur());
    act(() => vi.advanceTimersByTime(4000));
    expect(screen.queryByText('Saved')).not.toBeInTheDocument();
  });

  it('resumes the others when the focused toast is dismissed', () => {
    function Two() {
      const toast = useToast();
      useEffect(() => {
        toast.show({ title: 'First', durationMs: 4000 });
        toast.show({ title: 'Second', durationMs: 4000 });
      }, [toast]);
      return null;
    }
    render(
      <ToastProvider>
        <Two />
      </ToastProvider>,
    );
    const [firstDismiss] = screen.getAllByRole('button', { name: 'Dismiss' });
    act(() => firstDismiss!.focus());
    act(() => vi.advanceTimersByTime(10000));
    expect(screen.getByText('Second')).toBeInTheDocument();
    // Removing the focused button fires no blur in Chromium; simulate that by muting blur.
    firstDismiss!.addEventListener('blur', (event) => event.stopImmediatePropagation(), true);
    firstDismiss!.addEventListener('focusout', (event) => event.stopImmediatePropagation(), true);
    fireEvent.click(firstDismiss!);
    expect(screen.queryByText('First')).not.toBeInTheDocument();
    act(() => vi.advanceTimersByTime(4000));
    expect(screen.queryByText('Second')).not.toBeInTheDocument();
  });

  it('does not start a new toast while paused', () => {
    function Later() {
      const toast = useToast();
      return (
        <button type="button" onClick={() => toast.show({ title: 'Copied', durationMs: 1000 })}>
          Copy
        </button>
      );
    }
    render(
      <ToastProvider>
        <Later />
      </ToastProvider>,
    );
    const region = screen.getByRole('region', { name: 'Notifications' });
    fireEvent.pointerEnter(region);
    fireEvent.click(screen.getByRole('button', { name: 'Copy' }));
    act(() => vi.advanceTimersByTime(5000));
    expect(screen.getByText('Copied')).toBeInTheDocument();
    fireEvent.pointerLeave(region);
    act(() => vi.advanceTimersByTime(1000));
    expect(screen.queryByText('Copied')).not.toBeInTheDocument();
  });
});

describe('Reduced motion styles', () => {
  const css = ['display.css', 'data.css', 'forms.css']
    .map((file) => readFileSync(resolve(import.meta.dirname, '../src/styles', file), 'utf8'))
    .join('\n');

  it('fades the spinner and the indeterminate bar instead of spinning at near-zero duration', () => {
    for (const selector of ['.sl-spinner', '.sl-progress__bar--indeterminate']) {
      const pattern = new RegExp(
        `prefers-reduced-motion: reduce\\)\\s*\\{\\s*\\${selector}\\s*\\{[^}]*sl-busy-fade var\\(--sl-duration-feedback\\)`,
      );
      expect(css, selector).toMatch(pattern);
      expect(css).toContain(`[data-reduced-motion='true'] ${selector} {`);
    }
  });

  it('gives buttons inside fields a touch-target hit area', () => {
    expect(css).toMatch(/\.sl-control__action::after\s*\{[^}]*--sl-touch-target-web/);
  });
});
