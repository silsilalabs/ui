import { useRef, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Copy, Edit, Info, Trash2 } from 'lucide-react';
import {
  ActionMenu,
  Alert,
  Banner,
  Button,
  ConfirmDialog,
  Dialog,
  Divider,
  Heading,
  IconButton,
  Inline,
  InlineMessage,
  OfflineBanner,
  Popover,
  Select,
  Sheet,
  Stack,
  Text,
  TextField,
  ToastProvider,
  Tooltip,
  useToast,
} from '@silsilalabs/ui';

const meta: Meta = {
  title: 'Components/Overlays & Feedback',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          '**Responsive behavior:** `Dialog` goes full-screen on phone (`<640px`), `Sheet` becomes a bottom sheet on phone and a side drawer on desktop, and `ActionMenu` switches to a phone bottom sheet automatically.',
      },
    },
  },
};

export default meta;

function OverlaysDemo() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [showAlert, setShowAlert] = useState(true);
  const toast = useToast();

  return (
    <Stack gap="5" style={{ maxInlineSize: '48rem' }}>
      <Stack gap="2">
        <Heading level={2} size="section">
          Overlays (Dialog, ConfirmDialog, Sheet, Popover, ActionMenu, Tooltip)
        </Heading>
        <Inline gap="3">
          <Button variant="primary" onClick={() => setDialogOpen(true)}>
            Open Dialog
          </Button>
          <Button variant="danger" onClick={() => setConfirmOpen(true)}>
            Delete Confirm
          </Button>
          <Button variant="secondary" onClick={() => setSheetOpen(true)}>
            Open Sheet
          </Button>
          <Popover trigger={<Button variant="ghost">Popover</Button>}>
            {({ close }) => (
              <Stack gap="3">
                <Text variant="label" weight="semibold">
                  Anchored popover
                </Text>
                <Text variant="caption" tone="muted">
                  Flips automatically on RTL and viewport edges.
                </Text>
                <Button size="sm" variant="secondary" onClick={close}>
                  Got it
                </Button>
              </Stack>
            )}
          </Popover>
          <ActionMenu
            title="Primary checking"
            items={[
              {
                id: 'edit',
                label: 'Edit account',
                icon: Edit,
                shortcut: 'E',
                onAction: () => toast.saved(),
              },
              { id: 'copy', label: 'Copy IBAN', icon: Copy, onAction: () => toast.copied() },
              {
                id: 'delete',
                label: 'Delete account',
                icon: Trash2,
                tone: 'danger',
                separatorBefore: true,
                onAction: () => setConfirmOpen(true),
              },
            ]}
          />
          <Tooltip content="Shows keyboard & hover guidance">
            <IconButton icon={Info} label="More info" variant="ghost" />
          </Tooltip>
        </Inline>
      </Stack>

      <Dialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        title="Add transaction"
        description="Full-screen on phone, centered modal on desktop."
        footer={
          <>
            <Button variant="ghost" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                setDialogOpen(false);
                toast.saved();
              }}
            >
              Save
            </Button>
          </>
        }
      >
        <Stack gap="3">
          <TextField label="Description" placeholder="Coffee & groceries" />
          <TextField label="Notes" optional placeholder="Optional details" />
        </Stack>
      </Dialog>

      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        preset="delete"
        onConfirm={() => {
          setConfirmOpen(false);
          toast.deleted(() => toast.show({ title: 'Restored item', tone: 'success' }));
        }}
      />

      <Sheet
        open={sheetOpen}
        onOpenChange={setSheetOpen}
        title="Filters"
        description="Bottom sheet on phone, inline-end drawer on desktop."
        footer={
          <Button variant="primary" onClick={() => setSheetOpen(false)}>
            Apply
          </Button>
        }
      >
        <Stack gap="3">
          <TextField label="Merchant" placeholder="Search merchant…" />
          <Text variant="caption" tone="muted">
            Focus is trapped inside the sheet and restored to the trigger on close.
          </Text>
        </Stack>
      </Sheet>

      <Divider />

      <Stack gap="2">
        <Heading level={2} size="section">
          Toasts (with Undo)
        </Heading>
        <Inline gap="2">
          <Button variant="secondary" onClick={() => toast.saved()}>
            Saved toast
          </Button>
          <Button
            variant="secondary"
            onClick={() => toast.deleted(() => toast.show({ title: 'Undone!', tone: 'info' }))}
          >
            Deleted + Undo toast
          </Button>
          <Button
            variant="ghost"
            onClick={() =>
              toast.show({
                title: 'Sync delayed',
                description: 'We will retry automatically.',
                tone: 'warning',
              })
            }
          >
            Warning toast
          </Button>
        </Inline>
      </Stack>

      <Divider />

      <Stack gap="3">
        <Heading level={2} size="section">
          Alert, Banner, InlineMessage & OfflineBanner
        </Heading>
        <OfflineBanner
          forceVisible
          onRetry={() => toast.show({ title: 'Checking connection…', tone: 'info' })}
        />
        <Banner tone="info">You are exploring sample demo data. Changes are not saved.</Banner>
        {showAlert && (
          <Alert tone="success" title="Backup exported" onDismiss={() => setShowAlert(false)}>
            Your encrypted JSON snapshot downloaded cleanly.
          </Alert>
        )}
        <Alert tone="warning" title="Estimated foreign exchange">
          Final AED amount updates once your bank posts the settlement.
        </Alert>
        <Alert tone="danger" title="Import could not finish">
          Two rows had invalid dates and were skipped.
        </Alert>
        <Inline gap="4">
          <InlineMessage tone="info">Draft</InlineMessage>
          <InlineMessage tone="success">Verified</InlineMessage>
          <InlineMessage tone="warning">Stale rate</InlineMessage>
          <InlineMessage tone="danger">Invalid amount</InlineMessage>
        </Inline>
      </Stack>
    </Stack>
  );
}

export const AllOverlaysAndFeedback: StoryObj = {
  render: () => (
    <ToastProvider>
      <OverlaysDemo />
    </ToastProvider>
  ),
};

const CATEGORY_OPTIONS = [
  { value: 'groceries', label: 'Groceries' },
  { value: 'dining', label: 'Dining', description: 'Cafes and restaurants' },
  { value: 'transport', label: 'Transport' },
  { value: 'bills', label: 'Bills' },
  { value: 'gold', label: 'Gold & jewellery' },
];

function SelectInOverlaysShowcase() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [category, setCategory] = useState<string | null>(null);
  return (
    <Stack gap="3">
      <Text variant="caption" tone="muted">
        Option lists open above Dialog and Sheet (they use --sl-z-popover, which sits above
        --sl-z-modal), stay reachable for screen readers, and Escape closes only the list.
      </Text>
      <Inline gap="3">
        <Button variant="primary" onClick={() => setDialogOpen(true)}>
          Select in Dialog
        </Button>
        <Button variant="secondary" onClick={() => setSheetOpen(true)}>
          Select in Sheet
        </Button>
      </Inline>
      <Text variant="label">Category: {category ?? 'none'}</Text>
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen} title="Edit transaction">
        <Select
          label="Category"
          options={CATEGORY_OPTIONS}
          value={category}
          onChange={setCategory}
        />
      </Dialog>
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen} title="Filter">
        <Select
          label="Category"
          options={CATEGORY_OPTIONS}
          value={category}
          onChange={setCategory}
        />
      </Sheet>
    </Stack>
  );
}

export const SelectInsideDialogAndSheet: StoryObj = {
  name: 'Select inside Dialog and Sheet',
  render: () => <SelectInOverlaysShowcase />,
};

function SelectInNativeDialogShowcase() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [category, setCategory] = useState<string | null>(null);
  return (
    <Stack gap="3">
      <Text variant="caption" tone="muted">
        Apps with their own native &lt;dialog&gt; (opened with showModal(), as in Sifr) put it in
        the browser top layer. The option list follows the trigger into that dialog so it stays
        visible and clickable.
      </Text>
      <Inline gap="3">
        <Button variant="primary" onClick={() => dialogRef.current?.showModal()}>
          Select in native dialog
        </Button>
      </Inline>
      <Text variant="label">Category: {category ?? 'none'}</Text>
      <dialog
        ref={dialogRef}
        aria-label="Native dialog"
        style={{
          border: '1px solid var(--sl-line)',
          borderRadius: 'var(--sl-radius-card)',
          background: 'var(--sl-surface)',
          color: 'var(--sl-text)',
          padding: 'var(--sl-space-5)',
          minInlineSize: '20rem',
        }}
      >
        <Stack gap="4">
          <Select
            label="Category"
            options={CATEGORY_OPTIONS}
            value={category}
            onChange={setCategory}
          />
          <Button onClick={() => dialogRef.current?.close()}>Close</Button>
        </Stack>
      </dialog>
    </Stack>
  );
}

export const SelectInsideNativeDialog: StoryObj = {
  name: 'Select inside a native <dialog>',
  render: () => <SelectInNativeDialogShowcase />,
};
