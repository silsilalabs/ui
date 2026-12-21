import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ErrorBoundary } from '../src/index.js';

let crash = true;
function Flaky() {
  if (crash) throw new Error('boom');
  return <p>Loaded</p>;
}

describe('ErrorBoundary', () => {
  let consoleError: ReturnType<typeof vi.spyOn>;
  beforeEach(() => {
    crash = true;
    consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
  });
  afterEach(() => consoleError.mockRestore());

  it('shows ErrorState, reports the error, and retries', async () => {
    const user = userEvent.setup();
    const onError = vi.fn();
    const onReset = vi.fn();
    const { container } = render(
      <ErrorBoundary onError={onError} onReset={onReset} fallbackProps={{ headingLevel: 2 }}>
        <Flaky />
      </ErrorBoundary>,
    );
    expect(screen.getByRole('heading', { level: 2 })).toBeInTheDocument();
    expect(onError).toHaveBeenCalledWith(
      expect.objectContaining({ message: 'boom' }),
      expect.anything(),
    );
    const results = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } });
    expect(results.violations).toEqual([]);
    crash = false;
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(screen.getByText('Loaded')).toBeInTheDocument();
    expect(onReset).toHaveBeenCalledOnce();
  });

  it('takes a custom fallback and resets when a reset key changes', async () => {
    const user = userEvent.setup();
    function Harness() {
      const [route, setRoute] = useState('a');
      return (
        <>
          <button type="button" onClick={() => setRoute('b')}>
            Go
          </button>
          <ErrorBoundary
            resetKeys={[route]}
            fallback={({ error }) => <p role="alert">Failed: {(error as Error).message}</p>}
          >
            <Flaky />
          </ErrorBoundary>
        </>
      );
    }
    render(<Harness />);
    expect(screen.getByRole('alert')).toHaveTextContent('Failed: boom');
    crash = false;
    await user.click(screen.getByRole('button', { name: 'Go' }));
    expect(screen.getByText('Loaded')).toBeInTheDocument();
  });
});
