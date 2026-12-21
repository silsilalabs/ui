import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Button,
  Drawer,
  PullToRefresh,
  ReorderableList,
  Stack,
  Text,
  VirtualList,
} from '@silsilalabs/ui';

const meta: Meta = {
  title: 'Components/Lists & Drawer',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          '`VirtualList` draws only the rows in view, so thousands of rows scroll smoothly; rows share one height, and `onEndReached` with `loadingMore` gives infinite scroll. `ReorderableList` lets people order rows by dragging the handle or from the keyboard (Enter, arrows, Enter). `PullToRefresh` refreshes a list when pulled down from the top on touch screens and offers a Refresh button to keyboard users. `Drawer` docks beside the content on wide screens and opens as a sheet on narrow ones; use it for details and filters that people check while working.',
      },
    },
  },
};

export default meta;

function Infinite() {
  const [rows, setRows] = useState(() =>
    Array.from({ length: 50 }, (_, i) => `Transaction ${i + 1}`),
  );
  const [loading, setLoading] = useState(false);
  const loadMore = () => {
    if (rows.length >= 500) return;
    setLoading(true);
    setTimeout(() => {
      setRows((current) => [
        ...current,
        ...Array.from({ length: 50 }, (_, i) => `Transaction ${current.length + i + 1}`),
      ]);
      setLoading(false);
    }, 600);
  };
  return (
    <Stack gap="2" style={{ maxInlineSize: '28rem' }}>
      <VirtualList
        aria-label="Transactions"
        items={rows}
        getKey={(row) => row}
        renderItem={(row) => <Text>{row}</Text>}
        itemHeight={48}
        height="20rem"
        onEndReached={loadMore}
        loadingMore={loading}
      />
      <Text tone="muted">{rows.length} loaded</Text>
    </Stack>
  );
}

export const InfiniteScroll: StoryObj = {
  render: () => <Infinite />,
};

function Reorder() {
  const [items, setItems] = useState(['Rent', 'Groceries', 'Fuel', 'School fees', 'Savings']);
  return (
    <Stack gap="2" style={{ maxInlineSize: '24rem' }}>
      <ReorderableList
        aria-label="Budget categories"
        items={items}
        getKey={(item) => item}
        getTextValue={(item) => item}
        renderItem={(item) => <Text>{item}</Text>}
        onReorder={setItems}
      />
      <Text tone="muted">Order: {items.join(', ')}</Text>
    </Stack>
  );
}

export const DragToReorder: StoryObj = {
  render: () => <Reorder />,
};

function Pull() {
  const [count, setCount] = useState(0);
  return (
    <PullToRefresh
      onRefresh={() =>
        new Promise<void>((resolve) => setTimeout(() => (setCount((c) => c + 1), resolve()), 800))
      }
      style={{
        blockSize: '16rem',
        border: '1px solid var(--sl-line)',
        borderRadius: 'var(--sl-radius-card)',
      }}
    >
      <Stack gap="2" style={{ padding: 'var(--sl-space-4)' }}>
        <Text>Pull down on a touch screen, or Tab to the Refresh button.</Text>
        <Text tone="muted">Refreshed {count} times</Text>
      </Stack>
    </PullToRefresh>
  );
}

export const PullDownToRefresh: StoryObj = {
  render: () => <Pull />,
};

function Docked() {
  const [open, setOpen] = useState(true);
  return (
    <div style={{ display: 'flex', minBlockSize: '24rem', border: '1px solid var(--sl-line)' }}>
      <main style={{ flex: 1, padding: 'var(--sl-space-4)' }}>
        <Stack gap="3">
          <Text>Main content stays usable while the drawer is docked.</Text>
          <Button onClick={() => setOpen((value) => !value)}>
            {open ? 'Hide filters' : 'Show filters'}
          </Button>
        </Stack>
      </main>
      <Drawer
        open={open}
        onOpenChange={setOpen}
        title="Filters"
        description="Narrow the list"
        footer={<Button onClick={() => setOpen(false)}>Apply</Button>}
      >
        <Text>Date, account and category filters go here.</Text>
      </Drawer>
    </div>
  );
}

export const DockedDrawer: StoryObj = {
  render: () => <Docked />,
};
