import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { Table, type TableColumn, type TableGroup } from '../src/index.js';

async function expectNoAxeViolations(container: HTMLElement) {
  const results = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } });
  expect(results.violations).toEqual([]);
}

interface Txn {
  readonly id: string;
  readonly payee: string;
  readonly amount: string;
}

const columns: TableColumn<Txn>[] = [
  { id: 'payee', header: 'Payee', cell: (r) => r.payee, primary: true },
  { id: 'amount', header: 'Amount', cell: (r) => r.amount, align: 'end' },
];

const groups: TableGroup<Txn>[] = [
  {
    id: 'today',
    label: 'Today',
    summary: 'AED 54.00',
    rows: [
      { id: 't1', payee: 'Grocer', amount: 'AED 42.00' },
      { id: 't2', payee: 'Cafe', amount: 'AED 12.00' },
    ],
  },
  {
    id: 'yesterday',
    label: 'Yesterday',
    rows: [{ id: 't3', payee: 'Metro', amount: 'AED 7.50' }],
  },
];

describe('Table grouped rows', () => {
  it('renders each group as a rowgroup with a header row and its child rows', async () => {
    const { container } = render(
      <Table
        ariaLabel="Transactions"
        layout="table"
        columns={columns}
        groups={groups}
        getRowId={(r) => r.id}
        rowActions={() => <button type="button">Edit</button>}
      />,
    );
    const table = screen.getByRole('table', { name: 'Transactions' });
    const bodies = table.querySelectorAll('tbody');
    expect(bodies).toHaveLength(2);

    const todayHeader = screen.getByRole('rowheader', { name: /Today/ });
    expect(todayHeader).toHaveAttribute('scope', 'rowgroup');
    // Spans selection/data/action columns.
    expect(todayHeader).toHaveAttribute('colspan', '3');
    expect(todayHeader).toHaveTextContent('AED 54.00');

    const firstGroupRows = within(bodies[0] as HTMLElement).getAllByRole('row');
    expect(firstGroupRows).toHaveLength(3);
    expect(firstGroupRows[1]).toHaveTextContent('Grocer');
    expect(within(bodies[1] as HTMLElement).getAllByRole('row')).toHaveLength(2);
    await expectNoAxeViolations(container);
  });

  it('selects across groups and counts all grouped rows', async () => {
    const user = userEvent.setup();
    function Harness() {
      const [selected, setSelected] = useState<string[]>([]);
      return (
        <Table
          ariaLabel="Transactions"
          layout="table"
          columns={columns}
          groups={groups}
          getRowId={(r) => r.id}
          selectable
          selectedIds={selected}
          onSelectionChange={setSelected}
        />
      );
    }
    render(<Harness />);
    expect(screen.getByRole('rowheader', { name: /Yesterday/ })).toHaveAttribute('colspan', '3');
    await user.click(screen.getByRole('checkbox', { name: 'Select all rows' }));
    expect(screen.getByText('3 selected')).toBeInTheDocument();
  });

  it('renders labelled card groups on phone layouts', async () => {
    const { container } = render(
      <Table
        ariaLabel="Transactions"
        layout="cards"
        columns={columns}
        groups={groups}
        getRowId={(r) => r.id}
      />,
    );
    const today = screen.getByRole('group', { name: /Today/ });
    expect(within(today).getAllByRole('listitem')).toHaveLength(2);
    expect(
      within(screen.getByRole('group', { name: 'Yesterday' })).getAllByRole('listitem'),
    ).toHaveLength(1);
    await expectNoAxeViolations(container);
  });

  it('shows the empty state when every group is empty', () => {
    render(
      <Table
        ariaLabel="Transactions"
        layout="table"
        columns={columns}
        groups={[{ id: 'none', label: 'Today', rows: [] }]}
        getRowId={(r) => r.id}
      />,
    );
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
  });
});
