import { createRef } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { Home } from 'lucide-react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CodeBlock, CopyButton, Kbd, MessagesProvider, NavLink } from '../src/index.js';

async function expectNoAxeViolations(container: HTMLElement) {
  const results = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } });
  expect(results.violations).toEqual([]);
}

function mockClipboard() {
  const writeText = vi.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined);
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
  return writeText;
}

afterEach(() => {
  vi.useRealTimers();
});

describe('CopyButton', () => {
  it('copies, shows the copied state, announces it and resets', async () => {
    const user = userEvent.setup();
    // user-event installs its own clipboard; replace it after setup.
    const writeText = mockClipboard();
    const onCopy = vi.fn();
    const { container } = render(<CopyButton value="AE07 0331" onCopy={onCopy} resetAfter={50} />);
    const button = screen.getByRole('button', { name: 'Copy' });
    await user.click(button);
    expect(writeText).toHaveBeenCalledWith('AE07 0331');
    expect(onCopy).toHaveBeenCalledWith('AE07 0331');
    expect(await screen.findByRole('button', { name: 'Copied' })).toBe(button);
    expect(screen.getByRole('status')).toHaveTextContent('Copied to clipboard.');
    await expectNoAxeViolations(container);
    await waitFor(() => expect(screen.getByRole('button', { name: 'Copy' })).toBe(button));
  });

  it('reads a function value when pressed and reports clipboard errors', async () => {
    const user = userEvent.setup();
    // user-event installs its own clipboard; replace it after setup.
    const writeText = mockClipboard();
    writeText.mockRejectedValueOnce(new Error('denied'));
    const onCopyError = vi.fn();
    render(<CopyButton value={() => 'later'} label="Copy IBAN" onCopyError={onCopyError} />);
    await user.click(screen.getByRole('button', { name: 'Copy IBAN' }));
    expect(writeText).toHaveBeenCalledWith('later');
    expect(onCopyError).toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Copy IBAN' })).toBeInTheDocument();
  });
});

describe('CodeBlock', () => {
  it('shows code left to right in Arabic, is a focusable named region and copies', async () => {
    const user = userEvent.setup();
    // user-event installs its own clipboard; replace it after setup.
    const writeText = mockClipboard();
    const ref = createRef<HTMLElement>();
    const { container } = render(
      <MessagesProvider locale="ar">
        <div dir="rtl">
          <CodeBlock ref={ref} code="npm i @silsilalabs/ui" language="bash" className="extra" />
        </div>
      </MessagesProvider>,
    );
    const pre = container.querySelector('pre')!;
    expect(ref.current?.tagName).toBe('FIGURE');
    expect(ref.current).toHaveClass('sl-code-block', 'extra');
    expect(pre).toHaveAttribute('dir', 'ltr');
    expect(pre).toHaveAttribute('tabindex', '0');
    expect(pre).toHaveAccessibleName('bash');
    expect(container.querySelector('code')).toHaveAttribute('data-language', 'bash');
    await user.click(screen.getByRole('button', { name: 'نسخ bash' }));
    expect(writeText).toHaveBeenCalledWith('npm i @silsilalabs/ui');
    await expectNoAxeViolations(container);
  });

  it('can hide the copy button and header', () => {
    const { container } = render(<CodeBlock code="x" copyable={false} />);
    expect(screen.queryByRole('button')).toBeNull();
    expect(container.querySelector('figcaption')).toBeNull();
    expect(container.querySelector('pre')).toHaveAccessibleName('Code');
  });
});

describe('Kbd', () => {
  it('renders a key or a shortcut as nested kbd elements', async () => {
    const { container } = render(
      <p>
        Press <Kbd>Esc</Kbd> or <Kbd keys={['Ctrl', 'K']} />
      </p>,
    );
    const outer = container.querySelectorAll('p > kbd');
    expect(outer).toHaveLength(2);
    expect(outer[1]!.querySelectorAll('kbd')).toHaveLength(2);
    expect(outer[1]).toHaveAttribute('dir', 'ltr');
    await expectNoAxeViolations(container);
  });
});

describe('NavLink', () => {
  it('marks the active link with aria-current and forwards refs', async () => {
    const ref = createRef<HTMLAnchorElement>();
    const { container } = render(
      <nav aria-label="Site">
        <NavLink ref={ref} href="/" active icon={Home}>
          Home
        </NavLink>
        <NavLink href="/apps">Apps</NavLink>
      </nav>,
    );
    const home = screen.getByRole('link', { name: 'Home' });
    expect(home).toBe(ref.current);
    expect(home).toHaveAttribute('aria-current', 'page');
    expect(home).toHaveClass('sl-nav-link--active');
    expect(screen.getByRole('link', { name: 'Apps' })).not.toHaveAttribute('aria-current');
    await expectNoAxeViolations(container);
  });
});
