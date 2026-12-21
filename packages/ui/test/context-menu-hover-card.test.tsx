import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { Copy, Trash2 } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';
import { Button, ContextMenu, HoverCard, ThemeProvider } from '../src/index.js';

async function expectNoAxeViolations(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: { 'color-contrast': { enabled: false } },
  });
  expect(results.violations).toEqual([]);
}

function renderMenu(onCopy = vi.fn(), onDelete = vi.fn()) {
  const utils = render(
    <ThemeProvider brand="sifr" locale="en" target="scoped">
      <ContextMenu
        label="Transaction actions"
        items={[
          { id: 'copy', label: 'Copy', icon: Copy, onAction: onCopy },
          {
            id: 'delete',
            label: 'Delete',
            icon: Trash2,
            tone: 'danger',
            separatorBefore: true,
            onAction: onDelete,
          },
        ]}
      >
        <button type="button">Groceries</button>
      </ContextMenu>
    </ThemeProvider>,
  );
  return { ...utils, onCopy, onDelete };
}

describe('ContextMenu', () => {
  it('opens on right-click, runs an action and closes', async () => {
    const user = userEvent.setup();
    const { onCopy, container } = renderMenu();
    fireEvent.contextMenu(screen.getByRole('button', { name: 'Groceries' }), {
      clientX: 40,
      clientY: 60,
    });
    const menu = await screen.findByRole('menu', { name: 'Transaction actions' });
    expect(menu).toBeInTheDocument();
    await expectNoAxeViolations(container);
    await user.click(screen.getByRole('menuitem', { name: 'Copy' }));
    expect(onCopy).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
  });

  it('opens from the keyboard with Shift+F10 and closes with Escape', async () => {
    const user = userEvent.setup();
    renderMenu();
    screen.getByRole('button', { name: 'Groceries' }).focus();
    await user.keyboard('{Shift>}{F10}{/Shift}');
    expect(await screen.findByRole('menu')).toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('menuitem', { name: 'Copy' })).toHaveFocus());
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('menu')).not.toBeInTheDocument());
    await waitFor(() => expect(screen.getByRole('button', { name: 'Groceries' })).toHaveFocus());
  });

  it('opens on a touch long-press', async () => {
    vi.useFakeTimers();
    try {
      renderMenu();
      const target = screen.getByRole('button', { name: 'Groceries' });
      fireEvent.pointerDown(target, { pointerType: 'touch', clientX: 10, clientY: 10 });
      vi.advanceTimersByTime(600);
      vi.useRealTimers();
      expect(await screen.findByRole('menu')).toBeInTheDocument();
    } finally {
      vi.useRealTimers();
    }
  });

  it('does not open when disabled', () => {
    render(
      <ContextMenu disabled items={[{ id: 'a', label: 'A', onAction: () => {} }]}>
        <span>Area</span>
      </ContextMenu>,
    );
    fireEvent.contextMenu(screen.getByText('Area'));
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });
});

describe('HoverCard', () => {
  it('opens on keyboard focus of the trigger and passes axe', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <ThemeProvider brand="sabr" locale="en" target="scoped">
        <HoverCard delay={0} trigger={<Button variant="ghost">Metformin</Button>}>
          <p>500 mg, twice a day</p>
        </HoverCard>
      </ThemeProvider>,
    );
    await user.tab();
    expect(await screen.findByText('500 mg, twice a day')).toBeInTheDocument();
    await expectNoAxeViolations(container);
    // The card is portalled out of the container: it must have a name too.
    expect(screen.getByRole('dialog', { name: 'Metformin' })).toBeInTheDocument();
    await expectNoAxeViolations(document.body);
  });

  it('takes its own accessible name and keeps a trigger id', async () => {
    const user = userEvent.setup();
    render(
      <HoverCard
        delay={0}
        aria-label="Medicine details"
        trigger={
          <Button id="med" variant="ghost">
            Metformin
          </Button>
        }
      >
        <p>500 mg</p>
      </HoverCard>,
    );
    await user.tab();
    expect(await screen.findByRole('dialog', { name: 'Medicine details' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Metformin' })).toHaveAttribute('id', 'med');
  });

  it('respects controlled open state', () => {
    render(
      <HoverCard open trigger={<Button>Trigger</Button>}>
        <p>Always shown</p>
      </HoverCard>,
    );
    expect(screen.getByText('Always shown')).toBeInTheDocument();
  });
});
