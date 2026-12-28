import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Table, type TableColumn, type TableGroup, type TableProps } from '../src/index.js';

async function expectNoAxeViolations(container: Element) {
  const results = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } });
  expect(results.violations).toEqual([]);
}

interface Row {
  readonly id: string;
  readonly name: string;
  readonly amount: string;
}

const makeRows = (count: number, prefix = 'r'): Row[] =>
  Array.from({ length: count }, (_, index) => ({
    id: `${prefix}${index}`,
    name: `Row ${prefix === 'r' ? '' : `${prefix}-`}${index}`,
    amount: `${index}.00`,
  }));

const ROWS = makeRows(10_000);

const columns: TableColumn<Row>[] = [
  { id: 'name', header: 'Name', cell: (r) => r.name, primary: true, sortable: true },
  { id: 'amount', header: 'Amount', cell: (r) => r.amount, align: 'end' },
];

const ROW_HEIGHT = 52;
const VIEWPORT = 520;

function VirtualTable(props: Partial<TableProps<Row>>) {
  return (
    <Table<Row>
      ariaLabel="Ledger"
      layout="table"
      columns={columns}
      rows={ROWS}
      getRowId={(r) => r.id}
      virtualRows
      {...props}
    />
  );
}

/** Body rows that are drawn (data rows and group header rows), without spacers. */
const drawnRows = (table: HTMLElement) =>
  Array.from(table.querySelectorAll<HTMLTableRowElement>('tbody tr[aria-rowindex]'));

const spacers = (table: HTMLElement) =>
  Array.from(table.querySelectorAll<HTMLTableRowElement>('tbody tr.sl-table__spacer'));

const px = (el: HTMLElement) => Number.parseFloat(el.style.blockSize);

/** Everything in the body adds up to exactly `items * rowHeight`. */
function bodyHeight(table: HTMLElement) {
  return (
    drawnRows(table).reduce((sum, row) => sum + px(row), 0) +
    spacers(table).reduce((sum, row) => sum + px(row), 0)
  );
}

function scrollTo(region: HTMLElement, scrollTop: number) {
  fireEvent.scroll(region, { target: { scrollTop } });
}

describe('Table virtualRows', () => {
  let clientHeight: PropertyDescriptor | undefined;

  beforeEach(() => {
    clientHeight = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'clientHeight');
    Object.defineProperty(HTMLElement.prototype, 'clientHeight', {
      configurable: true,
      get(this: HTMLElement) {
        return this.classList.contains('sl-table-scroll') ? VIEWPORT : 0;
      },
    });
  });

  afterEach(() => {
    if (clientHeight) Object.defineProperty(HTMLElement.prototype, 'clientHeight', clientHeight);
    vi.unstubAllGlobals();
  });

  it('draws only a window of 10,000 rows, with the full count for screen readers', async () => {
    const { container } = render(<VirtualTable />);
    const table = screen.getByRole('table', { name: 'Ledger' });
    const region = screen.getByRole('region', { name: 'Ledger' });
    expect(region).toHaveAttribute('tabindex', '0');
    expect(region).toHaveClass('sl-table-scroll--virtual');
    expect(region.style.blockSize).toBe('32rem');
    expect(table).toHaveClass('sl-table--virtual');
    expect(table).toHaveAttribute('aria-rowcount', '10001');
    expect(table.querySelector('colgroup')).not.toBeNull();

    const rows = drawnRows(table);
    // 520px / 52px = 10 visible rows, +1 partly visible, +8 overscan below.
    expect(rows).toHaveLength(19);
    expect(within(table).getAllByRole('row')[0]).toHaveAttribute('aria-rowindex', '1');
    expect(rows[0]).toHaveAttribute('aria-rowindex', '2');
    expect(rows[0]).toHaveTextContent('Row 0');
    expect(rows[18]).toHaveAttribute('aria-rowindex', '20');
    expect(rows[0]?.style.blockSize).toBe('52px');

    const [bottom] = spacers(table);
    expect(bottom).toHaveAttribute('aria-hidden', 'true');
    expect(bottom?.style.blockSize).toBe(`${(10_000 - 19) * ROW_HEIGHT}px`);
    expect(bodyHeight(table)).toBe(10_000 * ROW_HEIGHT);
    await expectNoAxeViolations(container);
  });

  it('moves the window when scrolled and keeps the spacers exact', () => {
    render(<VirtualTable />);
    const table = screen.getByRole('table');
    const region = screen.getByRole('region', { name: 'Ledger' });
    scrollTo(region, 5_000 * ROW_HEIGHT);

    expect(screen.queryByText('Row 0')).toBeNull();
    expect(screen.getByText('Row 5000')).toBeInTheDocument();
    const rows = drawnRows(table);
    // 8 overscan above, the visible 11 and 8 below.
    expect(rows).toHaveLength(27);
    expect(rows[0]).toHaveTextContent('Row 4992');
    expect(rows[0]).toHaveAttribute('aria-rowindex', '4994');
    const [top, bottom] = spacers(table);
    expect(top?.style.blockSize).toBe(`${4_992 * ROW_HEIGHT}px`);
    expect(bottom?.style.blockSize).toBe(`${(10_000 - 5_019) * ROW_HEIGHT}px`);
    expect(bodyHeight(table)).toBe(10_000 * ROW_HEIGHT);

    // At the very end there is no bottom spacer.
    scrollTo(region, 10_000 * ROW_HEIGHT - VIEWPORT);
    expect(screen.getByText('Row 9999')).toBeInTheDocument();
    expect(spacers(table)).toHaveLength(1);
    expect(bodyHeight(table)).toBe(10_000 * ROW_HEIGHT);
  });

  it('honours rowHeight, height and overscan', () => {
    render(<VirtualTable rowHeight={40} height={400} overscan={2} />);
    const table = screen.getByRole('table');
    const region = screen.getByRole('region', { name: 'Ledger' });
    expect(region.style.blockSize).toBe('400px');
    // Measured box is 520px: 13 visible + 1 + 2 overscan.
    expect(drawnRows(table)).toHaveLength(16);
    expect(drawnRows(table)[0]?.style.blockSize).toBe('40px');
    scrollTo(region, 100 * 40);
    expect(drawnRows(table)[0]).toHaveTextContent('Row 98');
    expect(bodyHeight(table)).toBe(10_000 * 40);
  });

  it('windows grouped rows and keeps each drawn row under its rowgroup header', async () => {
    const groups: TableGroup<Row>[] = Array.from({ length: 100 }, (_, g) => ({
      id: `g${g}`,
      label: `Group ${g}`,
      summary: `${g} total`,
      rows: makeRows(100, `g${g}r`),
    }));
    const items = 100 * 101;
    const { container } = render(<VirtualTable groups={groups} />);
    const table = screen.getByRole('table');
    expect(table).toHaveAttribute('aria-rowcount', String(items + 1));
    expect(screen.getByRole('rowheader', { name: /Group 0/ })).toHaveAttribute('scope', 'rowgroup');
    expect(screen.queryByRole('rowheader', { name: /Group 1\b/ })).toBeNull();
    expect(bodyHeight(table)).toBe(items * ROW_HEIGHT);
    await expectNoAxeViolations(container);

    // Scroll into the middle of group 50 (header at item 5050): its header is still drawn,
    // with a spacer standing in for the rows between it and the window.
    const region = screen.getByRole('region', { name: 'Ledger' });
    scrollTo(region, 5_100 * ROW_HEIGHT);
    const header = screen.getByRole('rowheader', { name: /Group 50/ });
    expect(header).toHaveAttribute('scope', 'rowgroup');
    expect(header).toHaveAttribute('colspan', '2');
    const groupBody = header.closest('tbody') as HTMLElement;
    expect(groupBody).toHaveClass('sl-table__group');
    expect(header.closest('tr')).toHaveAttribute('aria-rowindex', '5052');
    const gap = groupBody.querySelector<HTMLElement>('tr.sl-table__spacer');
    // Window opens at item 5092 (5100 - 8 overscan): 41 rows between header and window.
    expect(gap?.style.blockSize).toBe(`${41 * ROW_HEIGHT}px`);
    expect(within(groupBody).getByText('Row g50r-41')).toBeInTheDocument();
    expect(within(groupBody).queryByText('Row g50r-40')).toBeNull();
    expect(screen.queryByRole('rowheader', { name: /Group 49/ })).toBeNull();

    // A window that spans two groups draws both headers in their own rowgroups.
    scrollTo(region, 5_145 * ROW_HEIGHT);
    expect(screen.getByRole('rowheader', { name: /Group 50/ })).toBeInTheDocument();
    expect(screen.getByRole('rowheader', { name: /Group 51/ }).closest('tbody')).toHaveClass(
      'sl-table__group',
    );
    expect(table.querySelectorAll('tbody.sl-table__group')).toHaveLength(2);
    expect(bodyHeight(table)).toBe(items * ROW_HEIGHT);
    scrollTo(region, 5_100 * ROW_HEIGHT);
    // Top and bottom spacers sit in their own hidden tbody.
    const hiddenBodies = table.querySelectorAll('tbody[aria-hidden="true"]');
    expect(hiddenBodies).toHaveLength(2);
    expect((hiddenBodies[0]?.querySelector('tr') as HTMLElement).style.blockSize).toBe(
      `${5_050 * ROW_HEIGHT}px`,
    );
    expect(bodyHeight(table)).toBe(items * ROW_HEIGHT);
    await expectNoAxeViolations(container);
  });

  it('select-all selects every row, not just the drawn ones', async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    function Harness() {
      const [selected, setSelected] = useState<string[]>([]);
      return (
        <VirtualTable
          selectable
          selectedIds={selected}
          onSelectionChange={(ids) => {
            onSelectionChange(ids);
            setSelected(ids);
          }}
        />
      );
    }
    render(<Harness />);
    await user.click(screen.getByRole('checkbox', { name: 'Select all rows' }));
    expect(onSelectionChange).toHaveBeenLastCalledWith(ROWS.map((r) => r.id));
    expect(screen.getByRole('checkbox', { name: 'Select all rows' })).toBeChecked();
  });

  it('shift-selects a range across rows that are not drawn', async () => {
    const user = userEvent.setup();
    let latest: string[] = [];
    function Harness() {
      const [selected, setSelected] = useState<string[]>([]);
      latest = selected;
      return (
        <VirtualTable
          columns={[{ id: 'name', header: 'Name', cell: (r) => r.name, primary: true }]}
          selectable
          selectedIds={selected}
          onSelectionChange={setSelected}
        />
      );
    }
    render(<Harness />);
    const rowBox = (name: string) =>
      within(screen.getByText(name).closest('tr') as HTMLElement).getByRole('checkbox');
    await user.click(rowBox('Row 1'));
    scrollTo(screen.getByRole('region', { name: 'Ledger' }), 5_000 * ROW_HEIGHT);
    expect(screen.queryByText('Row 1')).toBeNull();
    await user.keyboard('{Shift>}');
    await user.click(rowBox('Row 5002'));
    await user.keyboard('{/Shift}');
    expect(latest).toHaveLength(5_002);
    expect(latest[0]).toBe('r1');
    expect(latest.at(-1)).toBe('r5002');
  });

  it('moves focus to the scroll region when the focused row scrolls away', () => {
    render(<VirtualTable selectable selectedIds={[]} onSelectionChange={() => {}} />);
    const region = screen.getByRole('region', { name: 'Ledger' });
    const box = within(screen.getByText('Row 3').closest('tr') as HTMLElement).getByRole(
      'checkbox',
    );
    act(() => box.focus());
    expect(box).toHaveFocus();
    // Still drawn (within overscan): focus stays.
    scrollTo(region, 8 * ROW_HEIGHT);
    expect(box).toHaveFocus();
    scrollTo(region, 2_000 * ROW_HEIGHT);
    expect(screen.queryByText('Row 3')).toBeNull();
    expect(region).toHaveFocus();
  });

  it('keeps sorting, row actions and row clicks working', async () => {
    const user = userEvent.setup();
    const onSortChange = vi.fn();
    const onRowClick = vi.fn();
    render(
      <VirtualTable
        sort={{ columnId: 'name', direction: 'asc' }}
        onSortChange={onSortChange}
        onRowClick={onRowClick}
        rowActions={(r) => (
          <button type="button" aria-label={`Edit ${r.name}`}>
            Edit
          </button>
        )}
      />,
    );
    await user.click(screen.getByRole('button', { name: /Name/ }));
    expect(onSortChange).toHaveBeenCalledWith({ columnId: 'name', direction: 'desc' });
    expect(screen.getByRole('columnheader', { name: /Name/ })).toHaveAttribute(
      'aria-sort',
      'ascending',
    );
    const row = screen.getByText('Row 2').closest('tr') as HTMLElement;
    expect(row.style.cursor).toBe('pointer');
    expect(row.style.blockSize).toBe('52px');
    await user.click(row);
    expect(onRowClick).toHaveBeenCalledWith(ROWS[2]);
    expect(screen.getAllByRole('button', { name: /^Edit Row/ })).toHaveLength(19);
  });

  it('keeps resizable columns working with a fixed layout', async () => {
    const user = userEvent.setup();
    const onColumnResize = vi.fn();
    render(
      <VirtualTable
        resizableColumns
        columns={[
          { id: 'name', header: 'Name', cell: (r) => r.name, width: 200 },
          { id: 'amount', header: 'Amount', cell: (r) => r.amount, resizable: false },
        ]}
        onColumnResize={onColumnResize}
      />,
    );
    const table = screen.getByRole('table');
    expect(table).toHaveClass('sl-table--resizable', 'sl-table--virtual');
    const handle = screen.getByRole('separator', { name: /Resize column Name/ });
    handle.focus();
    await user.keyboard('{ArrowRight}');
    expect(onColumnResize).toHaveBeenLastCalledWith('name', 216);
    expect(table.querySelectorAll('col')[0]).toHaveStyle({ inlineSize: '216px' });
  });

  it('shows the skeleton (not windowed) while loading, and the empty state', () => {
    const { rerender } = render(<VirtualTable loading skeletonRows={3} rows={[]} />);
    const table = screen.getByRole('table');
    expect(table).not.toHaveAttribute('aria-rowcount');
    const skeletonRows = table.querySelectorAll('tbody tr');
    expect(skeletonRows).toHaveLength(3);
    expect((skeletonRows[0] as HTMLElement).style.blockSize).toBe('52px');
    rerender(<VirtualTable rows={[]} emptyState={<p>Nothing here</p>} />);
    expect(screen.getByText('Nothing here')).toBeInTheDocument();
    expect(screen.queryByRole('table')).toBeNull();
    // Rows arriving after the empty state are windowed with the measured box.
    rerender(<VirtualTable />);
    expect(drawnRows(screen.getByRole('table'))).toHaveLength(19);
  });

  it('draws a first screenful when rendered on the server', () => {
    const html = renderToString(<VirtualTable height="26rem" />);
    // 26rem = 416px / 52px = 8 rows, +1, +8 overscan.
    expect(html.match(/aria-rowindex="/g)).toHaveLength(1 + 17);
    expect(html).toContain('aria-rowcount="10001"');
  });

  it('leaves the table untouched without virtualRows', () => {
    render(<VirtualTable virtualRows={false} rows={ROWS.slice(0, 30)} />);
    const table = screen.getByRole('table');
    expect(table).not.toHaveAttribute('aria-rowcount');
    expect(table).not.toHaveClass('sl-table--virtual');
    expect(table.querySelector('colgroup')).toBeNull();
    expect(table.querySelector('[aria-rowindex]')).toBeNull();
    expect(table.querySelector('.sl-table__spacer')).toBeNull();
    const scroll = table.parentElement as HTMLElement;
    expect(scroll.className).toBe('sl-table-scroll');
    expect(scroll.getAttributeNames()).toEqual(['class']);
    expect(screen.queryByRole('region')).toBeNull();
    expect(drawnRows(table)).toHaveLength(0);
    expect(table.querySelectorAll('tbody tr')).toHaveLength(30);
    expect((table.querySelector('tbody tr') as HTMLElement).getAttribute('style')).toBeNull();
  });
});

describe('Table virtualRows on phone cards', () => {
  class FakeObserver {
    static instances: FakeObserver[] = [];
    readonly targets: Element[] = [];
    disconnected = false;
    readonly callback: IntersectionObserverCallback;
    readonly options: IntersectionObserverInit | undefined;
    constructor(callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
      this.callback = callback;
      this.options = options;
      FakeObserver.instances.push(this);
    }
    observe(target: Element) {
      this.targets.push(target);
    }
    unobserve() {}
    disconnect() {
      this.disconnected = true;
    }
    takeRecords() {
      return [];
    }
  }

  const live = () => FakeObserver.instances.filter((o) => !o.disconnected);
  const reveal = () => {
    const [observer] = live();
    expect(observer).toBeDefined();
    act(() => {
      observer!.callback(
        [{ isIntersecting: true, target: observer!.targets[0] } as IntersectionObserverEntry],
        observer as unknown as IntersectionObserver,
      );
    });
  };

  beforeEach(() => {
    FakeObserver.instances = [];
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('adds cards in batches of 50 as the end comes into view', async () => {
    vi.stubGlobal('IntersectionObserver', FakeObserver);
    const { container } = render(<VirtualTable layout="cards" rows={ROWS.slice(0, 120)} />);
    const list = screen.getByRole('list', { name: 'Ledger' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(50);
    const sentinel = container.querySelector('.sl-table-cards__sentinel');
    expect(sentinel).toHaveAttribute('aria-hidden', 'true');
    expect(live()[0]?.targets).toEqual([sentinel]);
    expect(live()[0]?.options?.rootMargin).toBe('400px');
    await expectNoAxeViolations(container);

    reveal();
    expect(within(list).getAllByRole('listitem')).toHaveLength(100);
    reveal();
    expect(within(list).getAllByRole('listitem')).toHaveLength(120);
    expect(container.querySelector('.sl-table-cards__sentinel')).toBeNull();
    expect(live()).toHaveLength(0);
  });

  it('counts cards across groups', () => {
    vi.stubGlobal('IntersectionObserver', FakeObserver);
    const groups: TableGroup<Row>[] = [0, 1, 2].map((g) => ({
      id: `g${g}`,
      label: `Group ${g}`,
      rows: makeRows(40, `g${g}r`),
    }));
    render(<VirtualTable layout="cards" groups={groups} />);
    expect(
      within(screen.getByRole('group', { name: 'Group 0' })).getAllByRole('listitem'),
    ).toHaveLength(40);
    expect(
      within(screen.getByRole('group', { name: 'Group 1' })).getAllByRole('listitem'),
    ).toHaveLength(10);
    expect(screen.queryByRole('group', { name: 'Group 2' })).toBeNull();
    reveal();
    expect(
      within(screen.getByRole('group', { name: 'Group 1' })).getAllByRole('listitem'),
    ).toHaveLength(40);
    expect(
      within(screen.getByRole('group', { name: 'Group 2' })).getAllByRole('listitem'),
    ).toHaveLength(20);
  });

  it('renders every card when IntersectionObserver is missing', () => {
    vi.stubGlobal('IntersectionObserver', undefined);
    const { container } = render(<VirtualTable layout="cards" rows={ROWS.slice(0, 300)} />);
    expect(
      within(screen.getByRole('list', { name: 'Ledger' })).getAllByRole('listitem'),
    ).toHaveLength(300);
    expect(container.querySelector('.sl-table-cards__sentinel')).toBeNull();
  });

  it('renders every card without virtualRows', () => {
    vi.stubGlobal('IntersectionObserver', FakeObserver);
    render(<VirtualTable layout="cards" virtualRows={false} rows={ROWS.slice(0, 120)} />);
    expect(
      within(screen.getByRole('list', { name: 'Ledger' })).getAllByRole('listitem'),
    ).toHaveLength(120);
    expect(FakeObserver.instances).toHaveLength(0);
  });
});
