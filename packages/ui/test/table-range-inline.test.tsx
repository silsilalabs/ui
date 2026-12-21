import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { InlineCombobox, Table, type TableColumn } from '../src/index.js';

async function expectNoAxeViolations(container: Element) {
  const results = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } });
  expect(results.violations).toEqual([]);
}

interface Txn {
  readonly id: string;
  readonly payee: string;
  readonly category: string;
}

const CATEGORIES = [
  { value: 'groceries', label: 'Groceries' },
  { value: 'dining', label: 'Dining' },
  { value: 'transport', label: 'Transport' },
];

const initialRows: Txn[] = ['Carrefour', 'Talabat', 'RTA', 'ENOC', 'Spinneys'].map((payee, i) => ({
  id: `t${i + 1}`,
  payee,
  category: 'groceries',
}));

function Harness({ rangeSelection }: { readonly rangeSelection?: boolean }) {
  const [rows, setRows] = useState(initialRows);
  const [selected, setSelected] = useState<string[]>([]);
  const columns: TableColumn<Txn>[] = [
    { id: 'payee', header: 'Payee', cell: (r) => r.payee, primary: true },
    {
      id: 'category',
      header: 'Category',
      cell: (r) => (
        <InlineCombobox
          aria-label={`Category for ${r.payee}`}
          options={CATEGORIES}
          value={r.category}
          onChange={(category) =>
            setRows((all) => all.map((x) => (x.id === r.id ? { ...x, category } : x)))
          }
        />
      ),
    },
  ];
  return (
    <>
      <Table
        ariaLabel="Transactions"
        layout="table"
        columns={columns}
        rows={rows}
        getRowId={(r) => r.id}
        selectable
        selectedIds={selected}
        onSelectionChange={setSelected}
        {...(rangeSelection !== undefined ? { rangeSelection } : {})}
      />
      <p>Selected: {selected.join(',')}</p>
      <p>Categories: {rows.map((r) => r.category).join(',')}</p>
    </>
  );
}

const rowBox = (payee: string) =>
  within(screen.getByRole('row', { name: new RegExp(payee) })).getByRole('checkbox');

describe('Table range selection', () => {
  it('selects every row between the last toggled one and a shift-click', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(rowBox('Talabat'));
    await user.keyboard('{Shift>}');
    await user.click(rowBox('ENOC'));
    await user.keyboard('{/Shift}');
    expect(screen.getByText('Selected: t2,t3,t4')).toBeInTheDocument();

    // Shift-clicking a selected row clears the range back to the anchor.
    await user.keyboard('{Shift>}');
    await user.click(rowBox('RTA'));
    await user.keyboard('{/Shift}');
    expect(screen.getByText('Selected: t2')).toBeInTheDocument();
  });

  it('can be turned off', async () => {
    const user = userEvent.setup();
    render(<Harness rangeSelection={false} />);
    await user.click(rowBox('Carrefour'));
    await user.keyboard('{Shift>}');
    await user.click(rowBox('ENOC'));
    await user.keyboard('{/Shift}');
    expect(screen.getByText('Selected: t1,t4')).toBeInTheDocument();
  });
});

describe('InlineCombobox', () => {
  it('edits a cell in place: filters as you type and commits only on pick', async () => {
    const user = userEvent.setup();
    const { container } = render(<Harness />);
    const input = screen.getByRole('combobox', { name: 'Category for RTA' });
    expect(input).toHaveValue('Groceries');
    await user.click(input);
    await user.clear(input);
    await user.type(input, 'tra');
    const listbox = await screen.findByRole('listbox');
    expect(within(listbox).getAllByRole('option')).toHaveLength(1);
    expect(
      screen.getByText('Categories: groceries,groceries,groceries,groceries,groceries'),
    ).toBeInTheDocument();
    await user.keyboard('{ArrowDown}{Enter}');
    await waitFor(() =>
      expect(
        screen.getByText('Categories: groceries,groceries,transport,groceries,groceries'),
      ).toBeInTheDocument(),
    );
    expect(input).toHaveValue('Transport');
    await expectNoAxeViolations(container);
  });

  it('reverts on Escape without calling onChange', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(
      <InlineCombobox
        aria-label="Category"
        options={CATEGORIES}
        value="dining"
        onChange={onChange}
      />,
    );
    const input = screen.getByRole('combobox', { name: 'Category' });
    await user.click(input);
    await user.clear(input);
    await user.type(input, 'xyz');
    await user.keyboard('{Escape}{Escape}');
    await waitFor(() => expect(input).toHaveValue('Dining'));
    expect(onChange).not.toHaveBeenCalled();
  });
});
