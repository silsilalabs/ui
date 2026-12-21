import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Amount, Button, InlineCombobox, Table, type TableColumn } from '@silsilalabs/ui';

const meta: Meta = {
  title: 'Components/Table Editing',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          "Tick one row, then Shift+click (or Shift+Space) another to select every row between them; Shift on a ticked row clears the range. `InlineCombobox` edits one value in place, such as a transaction's category: it reads as text until hovered or focused, filters as you type and commits only when an option is picked, while Escape puts the old value back. Give each one an `aria-label` that names its row. Set `resizableColumns` (or `resizable` on one column) to let people drag a header's edge, or focus it and use the arrow keys (Shift for bigger steps, Home and End for the limits); double-click puts the starting width back. Pass `columnWidths` and `onColumnResize` to save widths between visits.",
      },
    },
  },
};

export default meta;

interface Txn {
  readonly id: string;
  readonly payee: string;
  readonly amount: number;
  readonly category: string;
}

const CATEGORIES = [
  { value: 'groceries', label: 'Groceries' },
  { value: 'dining', label: 'Dining' },
  { value: 'transport', label: 'Transport' },
  { value: 'fuel', label: 'Fuel' },
  { value: 'bills', label: 'Bills' },
];

const ROWS: Txn[] = [
  { id: 't1', payee: 'Carrefour', amount: -214.5, category: 'groceries' },
  { id: 't2', payee: 'Talabat', amount: -63, category: 'dining' },
  { id: 't3', payee: 'RTA Nol top-up', amount: -50, category: 'transport' },
  { id: 't4', payee: 'ENOC', amount: -120, category: 'fuel' },
  { id: 't5', payee: 'DEWA', amount: -410.25, category: 'bills' },
  { id: 't6', payee: 'Spinneys', amount: -88.75, category: 'groceries' },
];

function EditableTable() {
  const [rows, setRows] = useState(ROWS);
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
    {
      id: 'amount',
      header: 'Amount',
      align: 'end',
      cell: (r) => <Amount value={r.amount} currency="AED" />,
    },
  ];
  return (
    <Table
      ariaLabel="Transactions"
      columns={columns}
      rows={rows}
      getRowId={(r) => r.id}
      selectable
      selectedIds={selected}
      onSelectionChange={setSelected}
      bulkActions={
        <Button size="sm" variant="secondary" onClick={() => setSelected([])}>
          Clear
        </Button>
      }
    />
  );
}

export const RangeSelectAndInlineEdit: StoryObj = {
  render: () => <EditableTable />,
};

function ResizableTable() {
  const [widths, setWidths] = useState<Record<string, number>>({});
  const columns: TableColumn<Txn>[] = [
    {
      id: 'payee',
      header: 'Payee',
      cell: (r) => r.payee,
      primary: true,
      width: 220,
      minWidth: 120,
    },
    {
      id: 'category',
      header: 'Category',
      cell: (r) => CATEGORIES.find((c) => c.value === r.category)?.label,
      width: 160,
    },
    {
      id: 'amount',
      header: 'Amount',
      align: 'end',
      width: 140,
      cell: (r) => <Amount value={r.amount} currency="AED" />,
    },
  ];
  return (
    <Table
      ariaLabel="Transactions"
      layout="table"
      resizableColumns
      columns={columns}
      rows={ROWS}
      getRowId={(r) => r.id}
      columnWidths={widths}
      onColumnResize={(id, width) => setWidths((all) => ({ ...all, [id]: width }))}
    />
  );
}

export const ResizableColumns: StoryObj = {
  render: () => <ResizableTable />,
};
