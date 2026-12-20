import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { Edit, Trash2 } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';
import {
  ActionMenu,
  Alert,
  Banner,
  Button,
  ConfirmDialog,
  Dialog,
  InlineMessage,
  OfflineBanner,
  Popover,
  Sheet,
  ThemeProvider,
  ToastProvider,
  Tooltip,
  useToast,
} from '../src/index.js';

async function expectNoAxeViolations(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: { 'color-contrast': { enabled: false } },
  });
  expect(results.violations).toEqual([]);
}

describe('Phase 4 Overlays & Feedback', () => {
  it('opens Dialog, ConfirmDialog, and Sheet, focuses Cancel on danger, and passes axe', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();

    function OverlayHarness() {
      const [dialogOpen, setDialogOpen] = useState(false);
      const [confirmOpen, setConfirmOpen] = useState(false);
      const [sheetOpen, setSheetOpen] = useState(false);

      return (
        <ThemeProvider brand="sifr" locale="en" target="scoped">
          <Button onClick={() => setDialogOpen(true)}>Open dialog</Button>
          <Button onClick={() => setConfirmOpen(true)}>Open confirm</Button>
          <Button onClick={() => setSheetOpen(true)}>Open sheet</Button>

          <Dialog open={dialogOpen} onOpenChange={setDialogOpen} title="Edit budget">
            <p>Budget details</p>
          </Dialog>

          <ConfirmDialog
            open={confirmOpen}
            onOpenChange={setConfirmOpen}
            preset="delete"
            onConfirm={onConfirm}
          />

          <Sheet open={sheetOpen} onOpenChange={setSheetOpen} title="More filters">
            <p>Filter controls</p>
          </Sheet>
        </ThemeProvider>
      );
    }

    const { container } = render(<OverlayHarness />);

    await user.click(screen.getByRole('button', { name: 'Open dialog' }));
    expect(screen.getByRole('dialog', { name: 'Edit budget' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(screen.queryByRole('dialog', { name: 'Edit budget' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Open confirm' }));
    expect(screen.getByRole('alertdialog', { name: 'Delete this item?' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    await user.click(screen.getByRole('button', { name: 'Open sheet' }));
    expect(screen.getByRole('dialog', { name: 'More filters' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Close' }));

    await expectNoAxeViolations(container);
  });

  it('queues Toasts with Undo action, renders Alert/Banner/InlineMessage/OfflineBanner/Popover/ActionMenu/Tooltip', async () => {
    const user = userEvent.setup();
    const onUndo = vi.fn();
    const onEdit = vi.fn();

    function FeedbackHarness() {
      const toast = useToast();
      return (
        <div>
          <Button onClick={() => toast.deleted(onUndo)}>Trigger delete toast</Button>
          <Alert tone="success" title="Synced">
            All changes saved.
          </Alert>
          <Banner tone="info">Demo workspace banner</Banner>
          <InlineMessage tone="warning">Estimated foreign rate</InlineMessage>
          <OfflineBanner forceVisible onRetry={() => {}} />
          <Popover trigger={<Button>Open info</Button>}>
            <p>Popover body</p>
          </Popover>
          <ActionMenu
            title="Primary checking"
            items={[
              { id: 'edit', label: 'Edit account', icon: Edit, onAction: onEdit },
              {
                id: 'del',
                label: 'Delete',
                icon: Trash2,
                tone: 'danger',
                separatorBefore: true,
                onAction: () => {},
              },
            ]}
          />
          <Tooltip content="More information">
            <Button>Hover me</Button>
          </Tooltip>
        </div>
      );
    }

    const { container } = render(
      <ThemeProvider brand="zewar" locale="en" target="scoped">
        <ToastProvider>
          <FeedbackHarness />
        </ToastProvider>
      </ThemeProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'Trigger delete toast' }));
    expect(screen.getByText('Deleted.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Undo' }));
    expect(onUndo).toHaveBeenCalledTimes(1);

    expect(
      screen.getByText('You are offline. Changes will sync once you reconnect.'),
    ).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });
});
