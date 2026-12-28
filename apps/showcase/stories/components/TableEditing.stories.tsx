import { useMemo, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Archive, Pencil, Trash2 } from 'lucide-react';
import {
  ActionMenu,
  Amount,
  Button,
  InlineCombobox,
  Table,
  useFormatter,
  type TableColumn,
  type TableGroup,
  type TableSortState,
} from '@silsilalabs/ui';

const meta: Meta = {
  title: 'Components/Table Editing',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          "Tick one row, then Shift+click (or Shift+Space) another to select every row between them; Shift on a ticked row clears the range. `InlineCombobox` edits one value in place, such as a transaction's category: it reads as text until hovered or focused, filters as you type and commits only when an option is picked, while Escape puts the old value back. Give each one an `aria-label` that names its row. Set `resizableColumns` (or `resizable` on one column) to let people drag a header's edge, or focus it and use the arrow keys (Shift for bigger steps, Home and End for the limits); double-click puts the starting width back. Pass `columnWidths` and `onColumnResize` to save widths between visits. For thousands of rows, set `virtualRows`: the table scrolls inside its own box (`height`, 32rem by default) and draws only the rows in view, while screen readers still hear the full row count. Rows share one height (`rowHeight`, 52px by default), so keep each cell to one line; on phones the cards arrive in batches of 50 as people scroll. Use it from a few hundred rows up; below that, plain rows (or `Pagination`) read better.",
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

// Large generated ledgers for the virtual-row stories. A seeded generator keeps every
// render (and every screenshot) the same.
function seeded(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface LedgerRow {
  readonly id: string;
  readonly payee: string;
  readonly category: string;
  /** ISO date, YYYY-MM-DD. */
  readonly date: string;
  /** Minor units (fils). */
  readonly amount: number;
}

const PAYEES: readonly (readonly [payee: string, category: string, income?: boolean])[] = [
  ['Corner grocer', 'Groceries'],
  ['City metro', 'Transport'],
  ['Cafe on Main', 'Dining'],
  ['Fuel station', 'Fuel'],
  ['Electric utility', 'Bills'],
  ['Neighbourhood pharmacy', 'Health'],
  ['Bookshop', 'Shopping'],
  ['Gym membership', 'Health'],
  ['Monthly salary', 'Income', true],
  ['Refund', 'Income', true],
];

const LEDGER_END = Date.UTC(2026, 11, 20);
const DAY = 86_400_000;

function makeLedger(count: number, seed: number, rowsPerDay: number): LedgerRow[] {
  const random = seeded(seed);
  return Array.from({ length: count }, (_, index) => {
    const [payee, category, income] = PAYEES[Math.floor(random() * PAYEES.length)]!;
    const magnitude = Math.round((income ? 2_000 + random() * 18_000 : 5 + random() * 600) * 100);
    return {
      id: `txn-${seed}-${index}`,
      payee,
      category,
      date: new Date(LEDGER_END - Math.floor(index / rowsPerDay) * DAY).toISOString().slice(0, 10),
      amount: income ? magnitude : -magnitude,
    };
  });
}

const LEDGER = makeLedger(10_000, 7, 6);
const MONTHLY_LEDGER = makeLedger(3_000, 11, 8);

function sortLedger(rows: readonly LedgerRow[], sort: TableSortState | null) {
  if (!sort) return rows;
  const sign = sort.direction === 'asc' ? 1 : -1;
  const key = sort.columnId as 'payee' | 'date' | 'amount';
  return [...rows].sort((a, b) => {
    const x = a[key];
    const y = b[key];
    return (
      (typeof x === 'number' && typeof y === 'number'
        ? x - y
        : String(x).localeCompare(String(y))) * sign
    );
  });
}

function useLedgerColumns(): TableColumn<LedgerRow>[] {
  const format = useFormatter({ timeZone: 'UTC' });
  return [
    {
      id: 'payee',
      header: 'Payee',
      cell: (r) => r.payee,
      primary: true,
      sortable: true,
      width: 240,
      minWidth: 140,
    },
    { id: 'category', header: 'Category', cell: (r) => r.category, width: 160 },
    { id: 'date', header: 'Date', cell: (r) => format.date(r.date), sortable: true, width: 150 },
    {
      id: 'amount',
      header: 'Amount',
      align: 'end',
      sortable: true,
      width: 160,
      cell: (r) => (
        <Amount
          value={r.amount}
          currency="AED"
          tone={r.amount > 0 ? 'income' : 'neutral'}
          size="sm"
        />
      ),
    },
  ];
}

function VirtualLedger() {
  const columns = useLedgerColumns();
  const [sort, setSort] = useState<TableSortState | null>({ columnId: 'date', direction: 'desc' });
  const [selected, setSelected] = useState<string[]>([]);
  const [widths, setWidths] = useState<Record<string, number>>({});
  const rows = useMemo(() => sortLedger(LEDGER, sort), [sort]);
  return (
    <Table
      ariaLabel="All transactions"
      virtualRows
      columns={columns}
      rows={rows}
      getRowId={(r) => r.id}
      sort={sort}
      onSortChange={setSort}
      selectable
      selectedIds={selected}
      onSelectionChange={setSelected}
      bulkActions={
        <Button size="sm" variant="secondary" onClick={() => setSelected([])}>
          Clear
        </Button>
      }
      rowActions={(r) => (
        <ActionMenu
          title={r.payee}
          items={[
            { id: 'edit', label: 'Edit', icon: Pencil, onAction: () => {} },
            { id: 'archive', label: 'Archive', icon: Archive, onAction: () => {} },
            {
              id: 'delete',
              label: 'Delete',
              icon: Trash2,
              tone: 'danger',
              separatorBefore: true,
              onAction: () => {},
            },
          ]}
        />
      )}
      resizableColumns
      columnWidths={widths}
      onColumnResize={(id, width) => setWidths((all) => ({ ...all, [id]: width }))}
    />
  );
}

export const VirtualRows: StoryObj = {
  name: 'Virtual rows (10,000)',
  render: () => <VirtualLedger />,
};

function VirtualMonthlyLedger() {
  const columns = useLedgerColumns();
  const format = useFormatter({ timeZone: 'UTC' });
  const [selected, setSelected] = useState<string[]>([]);
  const groups = useMemo(() => {
    const byMonth = new Map<string, LedgerRow[]>();
    for (const row of MONTHLY_LEDGER) {
      const month = row.date.slice(0, 7);
      byMonth.set(month, [...(byMonth.get(month) ?? []), row]);
    }
    return [...byMonth].map(([month, rows]): TableGroup<LedgerRow> => ({
      id: month,
      label: format.date(`${month}-01`, { style: { month: 'long', year: 'numeric' } }),
      summary: (
        <Amount value={rows.reduce((sum, r) => sum + r.amount, 0)} currency="AED" size="sm" />
      ),
      rows,
    }));
  }, [format]);
  return (
    <Table
      ariaLabel="Transactions by month"
      virtualRows
      height="28rem"
      columns={columns}
      groups={groups}
      getRowId={(r) => r.id}
      selectable
      selectedIds={selected}
      onSelectionChange={setSelected}
    />
  );
}

export const VirtualGroupedRows: StoryObj = {
  name: 'Virtual rows grouped by month',
  render: () => <VirtualMonthlyLedger />,
};
