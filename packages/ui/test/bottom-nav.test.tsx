import { useRef, useState } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { Home, MoreHorizontal, Wallet } from 'lucide-react';
import { describe, expect, it } from 'vitest';
import { BottomNav, Sheet, Text } from '../src/index.js';

async function expectNoAxeViolations(container: HTMLElement) {
  const results = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } });
  expect(results.violations).toEqual([]);
}

function MoreHarness() {
  const [open, setOpen] = useState(false);
  const moreRef = useRef<HTMLButtonElement>(null);
  return (
    <>
      <BottomNav
        fixed={false}
        items={[
          { id: 'home', label: 'Home', icon: Home, href: '#/', active: true },
          { id: 'accounts', label: 'Accounts', icon: Wallet, href: '#/accounts' },
          {
            id: 'more',
            label: 'More',
            icon: MoreHorizontal,
            expanded: open,
            controls: 'more-sheet',
            triggerRef: moreRef,
            onClick: () => setOpen((v) => !v),
          },
        ]}
      />
      <Sheet id="more-sheet" open={open} onOpenChange={setOpen} title="More">
        <Text>Settings, help and sign out</Text>
      </Sheet>
    </>
  );
}

describe('BottomNav disclosure items', () => {
  it('exposes the More sheet open state with aria-expanded and aria-controls', async () => {
    const user = userEvent.setup();
    const { container } = render(<MoreHarness />);

    const more = screen.getByRole('button', { name: 'More' });
    expect(more).toHaveAttribute('aria-expanded', 'false');
    expect(more).toHaveAttribute('aria-haspopup', 'dialog');
    // No dangling aria-controls while the sheet is not in the DOM.
    expect(more).not.toHaveAttribute('aria-controls');
    expect(more).not.toHaveAttribute('aria-current');
    await expectNoAxeViolations(container);

    await user.click(more);
    const sheet = await screen.findByRole('dialog', { name: 'More' });
    expect(sheet).toHaveAttribute('id', 'more-sheet');
    expect(more).toHaveAttribute('aria-expanded', 'true');
    expect(more).toHaveAttribute('aria-controls', 'more-sheet');

    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(more).toHaveAttribute('aria-expanded', 'false');
  });

  it('keeps plain link and button items unchanged', () => {
    render(
      <BottomNav
        fixed={false}
        items={[
          { id: 'home', label: 'Home', icon: Home, href: '#/', active: true },
          { id: 'wallet', label: 'Wallet', icon: Wallet, onClick: () => {} },
        ]}
      />,
    );
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
    const wallet = screen.getByRole('button', { name: 'Wallet' });
    expect(wallet).not.toHaveAttribute('aria-expanded');
    expect(wallet).not.toHaveAttribute('aria-haspopup');
  });
});
