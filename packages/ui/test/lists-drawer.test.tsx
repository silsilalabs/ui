import { useState } from 'react';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Drawer, moveKeys, PullToRefresh, ReorderableList, VirtualList } from '../src/index.js';

async function expectNoAxeViolations(container: Element) {
  const results = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } });
  expect(results.violations).toEqual([]);
}

const ROWS = Array.from({ length: 1000 }, (_, index) => ({
  id: `r${index}`,
  name: `Row ${index}`,
}));

describe('VirtualList', () => {
  it('draws only the rows near the view, with positions for screen readers', async () => {
    const { container } = render(
      <VirtualList
        aria-label="Transactions"
        items={ROWS}
        getKey={(row) => row.id}
        renderItem={(row) => row.name}
        itemHeight={48}
      />,
    );
    const list = screen.getByRole('list', { name: 'Transactions' });
    const items = within(list).getAllByRole('listitem');
    expect(items.length).toBeLessThan(40);
    expect(items[0]).toHaveAttribute('aria-setsize', '1000');
    expect(items[0]).toHaveAttribute('aria-posinset', '1');
    expect(container.querySelector('.sl-virtual-list__spacer')).toHaveStyle({
      blockSize: '48000px',
    });
    await expectNoAxeViolations(container);
  });

  it('moves the window when scrolled and asks for more near the end', () => {
    const onEndReached = vi.fn();
    render(
      <VirtualList
        aria-label="Log"
        items={ROWS.slice(0, 100)}
        getKey={(row) => row.id}
        renderItem={(row) => row.name}
        itemHeight={40}
        onEndReached={onEndReached}
      />,
    );
    const list = screen.getByRole('list');
    expect(onEndReached).not.toHaveBeenCalled();
    fireEvent.scroll(list, { target: { scrollTop: 40 * 60 } });
    expect(screen.getByText('Row 60')).toBeInTheDocument();
    expect(screen.queryByText('Row 0')).toBeNull();
    fireEvent.scroll(list, { target: { scrollTop: 40 * 90 } });
    expect(onEndReached).toHaveBeenCalledOnce();
  });

  it('shows a loading row and an empty state', () => {
    const { rerender } = render(
      <VirtualList
        aria-label="Log"
        items={[]}
        getKey={(row: { id: string }) => row.id}
        renderItem={() => null}
        itemHeight={40}
        emptyState="Nothing yet"
      />,
    );
    expect(screen.getByText('Nothing yet')).toBeInTheDocument();
    rerender(
      <VirtualList
        aria-label="Log"
        items={ROWS.slice(0, 2)}
        getKey={(row) => row.id}
        renderItem={(row) => row.name}
        itemHeight={40}
        loadingMore
      />,
    );
    expect(screen.getByRole('list')).toHaveAttribute('aria-busy', 'true');
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
  });
});

describe('ReorderableList', () => {
  it('moveKeys puts the moved items before or after the target', () => {
    const items = ['a', 'b', 'c', 'd'];
    const id = (item: string) => item;
    expect(moveKeys(items, id, new Set(['d']), 'b', 'before')).toEqual(['a', 'd', 'b', 'c']);
    expect(moveKeys(items, id, new Set(['a']), 'c', 'after')).toEqual(['b', 'c', 'a', 'd']);
    expect(moveKeys(items, id, new Set(['a', 'b']), 'd', 'after')).toEqual(['c', 'd', 'a', 'b']);
  });

  it('renders a grid with drag handles and passes axe', async () => {
    function Harness() {
      const [items, setItems] = useState(['Rent', 'Groceries', 'Fuel']);
      return (
        <ReorderableList
          aria-label="Categories"
          items={items}
          getKey={(item) => item}
          getTextValue={(item) => item}
          renderItem={(item) => item}
          onReorder={setItems}
        />
      );
    }
    const { container } = render(<Harness />);
    const grid = screen.getByRole('grid', { name: 'Categories' });
    expect(within(grid).getAllByRole('row')).toHaveLength(3);
    expect(within(grid).getAllByRole('button', { name: /Drag to reorder/ })).toHaveLength(3);
    await expectNoAxeViolations(container);
  });
});

describe('PullToRefresh', () => {
  it('refreshes after a long enough pull and shows progress', async () => {
    let finish: () => void = () => {};
    const onRefresh = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
    const { container } = render(
      <PullToRefresh onRefresh={onRefresh} threshold={60}>
        <p>Items</p>
      </PullToRefresh>,
    );
    const area = container.querySelector('.sl-pull-to-refresh')!;
    fireEvent.touchStart(area, { touches: [{ clientY: 0 }] });
    fireEvent.touchMove(area, { touches: [{ clientY: 200 }] });
    fireEvent.touchEnd(area, { touches: [] });
    expect(onRefresh).toHaveBeenCalledOnce();
    expect(area).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByRole('status')).toHaveTextContent('Refreshing…');
    await act(async () => finish());
    await waitFor(() => expect(area).not.toHaveAttribute('aria-busy'));
  });

  it('ignores a short pull and offers a keyboard button', async () => {
    const user = userEvent.setup();
    const onRefresh = vi.fn();
    const { container } = render(
      <PullToRefresh onRefresh={onRefresh}>
        <p>Items</p>
      </PullToRefresh>,
    );
    const area = container.querySelector('.sl-pull-to-refresh')!;
    fireEvent.touchStart(area, { touches: [{ clientY: 0 }] });
    fireEvent.touchMove(area, { touches: [{ clientY: 20 }] });
    fireEvent.touchEnd(area, { touches: [] });
    expect(onRefresh).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Refresh' }));
    expect(onRefresh).toHaveBeenCalledOnce();
    await expectNoAxeViolations(container);
  });
});

describe('Drawer', () => {
  const realMatchMedia = window.matchMedia;
  afterEach(() => {
    window.matchMedia = realMatchMedia;
  });

  function mockWide(matches: boolean) {
    window.matchMedia = ((query: string) => ({
      matches,
      media: query,
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    })) as typeof window.matchMedia;
  }

  it('docks as a labelled side panel on wide screens and closes', async () => {
    mockWide(true);
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    const { container } = render(
      <div style={{ display: 'flex' }}>
        <main>Content</main>
        <Drawer open onOpenChange={onOpenChange} title="Filters" data-testid="drawer">
          <p>Pick a date</p>
        </Drawer>
      </div>,
    );
    const panel = screen.getByRole('complementary', { name: 'Filters' });
    expect(panel).toHaveAttribute('data-testid', 'drawer');
    expect(screen.queryByRole('dialog')).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Close' }));
    expect(onOpenChange).toHaveBeenCalledWith(false);
    await expectNoAxeViolations(container);
  });

  it('opens as a sheet on narrow screens', () => {
    mockWide(false);
    render(
      <Drawer open onOpenChange={() => {}} title="Filters">
        <p>Pick a date</p>
      </Drawer>,
    );
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.queryByRole('complementary')).toBeNull();
  });
});
