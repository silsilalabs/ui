import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Table, ThemeProvider, type TableColumn } from '../src/index.js';

async function expectNoAxeViolations(container: HTMLElement) {
  const results = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } });
  expect(results.violations).toEqual([]);
}

interface Txn {
  readonly id: string;
  readonly payee: string;
  readonly amount: string;
}

const rows: Txn[] = [
  { id: 't1', payee: 'Grocer', amount: 'AED 42.00' },
  { id: 't2', payee: 'Cafe', amount: 'AED 12.00' },
];

const columns: TableColumn<Txn>[] = [
  { id: 'payee', header: 'Payee', cell: (r) => r.payee, width: 200, sortable: true },
  { id: 'amount', header: 'Amount', cell: (r) => r.amount, align: 'end', width: 120 },
];

function colWidths(container: HTMLElement) {
  return Array.from(container.querySelectorAll('colgroup col')).map(
    (c) => (c as HTMLElement).style.inlineSize,
  );
}

describe('Table column resizing', () => {
  it('renders nothing extra unless resizing is turned on', () => {
    const { container } = render(
      <Table
        ariaLabel="Txns"
        layout="table"
        columns={columns}
        rows={rows}
        getRowId={(r) => r.id}
      />,
    );
    expect(container.querySelector('colgroup')).toBeNull();
    expect(screen.queryByRole('separator')).toBeNull();
    expect(container.querySelector('table')).not.toHaveClass('sl-table--resizable');
  });

  it('gives each resizable column a named, focusable separator with its width', async () => {
    const { container } = render(
      <Table
        ariaLabel="Txns"
        layout="table"
        resizableColumns
        columns={columns}
        rows={rows}
        getRowId={(r) => r.id}
        sort={{ columnId: 'payee', direction: 'asc' }}
        onSortChange={() => {}}
      />,
    );
    const handles = screen.getAllByRole('separator');
    expect(handles).toHaveLength(2);
    expect(screen.getByRole('separator', { name: 'Resize column Payee' })).toHaveAttribute(
      'aria-valuenow',
      '200',
    );
    expect(handles[0]).toHaveAttribute('aria-orientation', 'vertical');
    expect(handles[0]).toHaveAttribute('tabindex', '0');
    expect(container.querySelector('table')).toHaveClass('sl-table--resizable');
    expect(colWidths(container)).toEqual(['200px', '120px']);
    await expectNoAxeViolations(container);
  });

  it('lets a single column opt in or out', () => {
    render(
      <Table
        ariaLabel="Txns"
        layout="table"
        columns={[{ ...columns[0]!, resizable: true }, columns[1]!]}
        rows={rows}
        getRowId={(r) => r.id}
      />,
    );
    expect(screen.getAllByRole('separator')).toHaveLength(1);
  });

  it('resizes with the arrow keys, Shift for bigger steps, Home and End for the limits', async () => {
    const user = userEvent.setup();
    const onColumnResize = vi.fn();
    const { container } = render(
      <Table
        ariaLabel="Txns"
        layout="table"
        resizableColumns
        columns={[{ ...columns[0]!, minWidth: 100, maxWidth: 400 }, columns[1]!]}
        rows={rows}
        getRowId={(r) => r.id}
        onColumnResize={onColumnResize}
      />,
    );
    const handle = screen.getByRole('separator', { name: /Payee/ });
    handle.focus();
    await user.keyboard('{ArrowRight}');
    expect(onColumnResize).toHaveBeenLastCalledWith('payee', 216);
    expect(handle).toHaveAttribute('aria-valuenow', '216');
    await user.keyboard('{Shift>}{ArrowLeft}{/Shift}');
    expect(onColumnResize).toHaveBeenLastCalledWith('payee', 152);
    await user.keyboard('{Home}');
    expect(onColumnResize).toHaveBeenLastCalledWith('payee', 100);
    await user.keyboard('{End}');
    expect(onColumnResize).toHaveBeenLastCalledWith('payee', 400);
    expect(colWidths(container)[0]).toBe('400px');
  });

  it('flips the arrow keys in right-to-left layouts', async () => {
    const user = userEvent.setup();
    const onColumnResize = vi.fn();
    render(
      <div dir="rtl" style={{ direction: 'rtl' }}>
        <Table
          ariaLabel="Txns"
          layout="table"
          resizableColumns
          columns={columns}
          rows={rows}
          getRowId={(r) => r.id}
          onColumnResize={onColumnResize}
        />
      </div>,
    );
    screen.getByRole('separator', { name: /Payee/ }).focus();
    await user.keyboard('{ArrowLeft}');
    expect(onColumnResize).toHaveBeenLastCalledWith('payee', 216);
  });

  it('resizes by dragging and reports once on release', () => {
    const onColumnResize = vi.fn();
    render(
      <Table
        ariaLabel="Txns"
        layout="table"
        resizableColumns
        columns={columns}
        rows={rows}
        getRowId={(r) => r.id}
        onColumnResize={onColumnResize}
      />,
    );
    const handle = screen.getByRole('separator', { name: /Amount/ });
    fireEvent.pointerDown(handle, { button: 0, clientX: 300, pointerId: 1 });
    fireEvent.pointerMove(handle, { clientX: 340, pointerId: 1 });
    expect(handle).toHaveAttribute('aria-valuenow', '160');
    expect(onColumnResize).not.toHaveBeenCalled();
    fireEvent.pointerUp(handle, { clientX: 360, pointerId: 1 });
    expect(onColumnResize).toHaveBeenCalledTimes(1);
    expect(onColumnResize).toHaveBeenCalledWith('amount', 180);
  });

  it('does not sort when the handle inside a sortable header is pressed', async () => {
    const user = userEvent.setup();
    const onSortChange = vi.fn();
    render(
      <Table
        ariaLabel="Txns"
        layout="table"
        resizableColumns
        columns={columns}
        rows={rows}
        getRowId={(r) => r.id}
        onSortChange={onSortChange}
      />,
    );
    await user.click(screen.getByRole('separator', { name: /Payee/ }));
    expect(onSortChange).not.toHaveBeenCalled();
  });

  it('follows controlled widths and resets to the starting width on double-click', async () => {
    const user = userEvent.setup();
    function Controlled() {
      const [widths, setWidths] = useState<Record<string, number>>({ payee: 300 });
      return (
        <Table
          ariaLabel="Txns"
          layout="table"
          resizableColumns
          columns={columns}
          rows={rows}
          getRowId={(r) => r.id}
          columnWidths={widths}
          onColumnResize={(id, w) => setWidths((prev) => ({ ...prev, [id]: w }))}
        />
      );
    }
    const { container } = render(<Controlled />);
    expect(colWidths(container)[0]).toBe('300px');
    const handle = screen.getByRole('separator', { name: /Payee/ });
    handle.focus();
    await user.keyboard('{ArrowRight}');
    expect(colWidths(container)[0]).toBe('316px');
    await user.dblClick(handle);
    expect(colWidths(container)[0]).toBe('200px');
  });

  it('labels the handle in Arabic', () => {
    render(
      <ThemeProvider locale="ar">
        <Table
          ariaLabel="Txns"
          layout="table"
          resizableColumns
          columns={columns}
          rows={rows}
          getRowId={(r) => r.id}
        />
      </ThemeProvider>,
    );
    expect(screen.getAllByRole('separator')[0]).toHaveAccessibleName('تغيير عرض العمود Payee');
  });
});

describe('Table forced layouts', () => {
  it('marks only responsive tables for the phone fallback that hides the table', () => {
    const { container, rerender } = render(
      <Table ariaLabel="Txns" columns={columns} rows={rows} getRowId={(r) => r.id} />,
    );
    expect(container.firstElementChild).toHaveClass('sl-table-wrap--responsive');
    rerender(
      <Table
        ariaLabel="Txns"
        layout="table"
        columns={columns}
        rows={rows}
        getRowId={(r) => r.id}
      />,
    );
    expect(container.firstElementChild).not.toHaveClass('sl-table-wrap--responsive');
  });
});
