import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Archive, Pencil, Receipt, Sparkles, Trash2, TrendingUp, Wallet } from 'lucide-react';
import {
  Accordion,
  ActionMenu,
  ActiveFilters,
  ActivityFeed,
  Amount,
  Badge,
  Button,
  Card,
  DatePicker,
  DateRangePicker,
  FilterBar,
  FilterChip,
  Grid,
  Heading,
  Inline,
  List,
  ListItem,
  Panel,
  PanelBleed,
  PanelHeading,
  PeriodPicker,
  ProgressBar,
  ProgressRing,
  Select,
  SortMenu,
  Stack,
  Stat,
  Table,
  Text,
  type DateRangeValue,
  type PeriodValue,
  type TableSortState,
} from '@silsilalabs/ui';

const meta: Meta = {
  title: 'Components/Data, Filters & Pickers',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Data display, filtering, and temporal selection components. `Table` switches from a sticky sortable table on desktop to stacked cards under `640px`. `FilterBar` collapses secondary filters into a bottom `Sheet` on phone. `Amount` and `PeriodPicker` format numbers and dates with `Intl` for English and Arabic RTL.',
      },
    },
  },
};

export default meta;

interface SampleRecord {
  readonly id: string;
  readonly title: string;
  readonly category: string;
  readonly date: string;
  readonly amountMinor: number;
  readonly tone: 'income' | 'expense';
}

const SAMPLE_RECORDS: readonly SampleRecord[] = [
  {
    id: 't1',
    title: 'Crescent Market',
    category: 'Groceries',
    date: '2026-04-12',
    amountMinor: 24850,
    tone: 'expense',
  },
  {
    id: 't2',
    title: 'Monthly Payroll',
    category: 'Salary',
    date: '2026-04-01',
    amountMinor: 1850000,
    tone: 'income',
  },
  {
    id: 't3',
    title: 'Oasis Roasters',
    category: 'Dining',
    date: '2026-04-10',
    amountMinor: 4200,
    tone: 'expense',
  },
  {
    id: 't4',
    title: 'Metro Pass Renewal',
    category: 'Transport',
    date: '2026-04-08',
    amountMinor: 18000,
    tone: 'expense',
  },
];

export const KpiAndProgress: StoryObj = {
  render: () => (
    <Stack gap="6">
      <Grid columns="auto-fit" minItemWidth="14rem" gap="4">
        <Stat
          hero
          label="Net balance"
          value={<Amount value={4825000} currency="AED" size="lg" />}
          icon={Wallet}
          delta={<Badge tone="success">+8.4%</Badge>}
          helperText="vs last month"
        />
        <Stat
          label="Monthly savings"
          numericValue={6420}
          animate
          icon={TrendingUp}
          delta={<Badge tone="info">On track</Badge>}
          helperText="AED target 7,500"
        />
        <Stat
          label="Estimated portfolio"
          value={<Amount value={1294050} currency="AED" tone="income" estimated size="lg" />}
          icon={Sparkles}
          helperText="Live spot conversion"
        />
      </Grid>

      <Card>
        <Stack gap="4">
          <Heading level={3} size="section">
            Progress indicators
          </Heading>
          <ProgressBar label="Groceries budget" value={64} showValue />
          <ProgressBar label="Dining limit" value={88} showValue tone="warning" />
          <ProgressBar label="Travel cap" value={100} showValue tone="danger" />
          <ProgressBar label="Syncing statements…" indeterminate />
          <Inline gap="6" wrap>
            <ProgressRing label="Savings" value={76} tone="success" />
            <ProgressRing label="Budget" value={62} />
            <ProgressRing label="Alert" value={91} tone="danger" />
          </Inline>
        </Stack>
      </Card>
    </Stack>
  ),
};

function InteractiveTableAndFilters() {
  const [search, setSearch] = useState('');
  const [onlyExpenses, setOnlyExpenses] = useState(false);
  const [category, setCategory] = useState('all');
  const [sortBy, setSortBy] = useState<'date' | 'amount'>('date');
  const [tableSort, setTableSort] = useState<TableSortState>({
    columnId: 'date',
    direction: 'desc',
  });
  const [selectedIds, setSelectedIds] = useState<string[]>(['t1']);

  const filtered = SAMPLE_RECORDS.filter((row) => {
    if (onlyExpenses && row.tone !== 'expense') return false;
    if (category !== 'all' && row.category !== category) return false;
    if (search && !row.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  }).sort((a, b) => {
    const dir = tableSort.direction === 'asc' ? 1 : -1;
    if (tableSort.columnId === 'amount') return (a.amountMinor - b.amountMinor) * dir;
    if (tableSort.columnId === 'title') return a.title.localeCompare(b.title) * dir;
    return a.date.localeCompare(b.date) * dir;
  });

  const activeFilters = [
    ...(onlyExpenses
      ? [{ id: 'exp', label: 'Expenses only', onRemove: () => setOnlyExpenses(false) }]
      : []),
    ...(category !== 'all'
      ? [{ id: 'cat', label: `Category: ${category}`, onRemove: () => setCategory('all') }]
      : []),
  ];

  return (
    <Stack gap="4">
      <FilterBar
        searchValue={search}
        onSearchChange={setSearch}
        quickFilters={
          <FilterChip label="Expenses" selected={onlyExpenses} onToggle={setOnlyExpenses} />
        }
        moreFilters={
          <Select
            aria-label="Category"
            value={category}
            onChange={setCategory}
            options={[
              { value: 'all', label: 'All categories' },
              { value: 'Groceries', label: 'Groceries' },
              { value: 'Dining', label: 'Dining' },
              { value: 'Transport', label: 'Transport' },
              { value: 'Salary', label: 'Salary' },
            ]}
          />
        }
        sort={
          <SortMenu
            value={sortBy}
            onChange={(next) => {
              setSortBy(next);
              setTableSort({ columnId: next, direction: 'desc' });
            }}
            options={[
              { value: 'date', label: 'Date' },
              { value: 'amount', label: 'Amount' },
            ]}
          />
        }
        activeFilters={activeFilters}
        onClearAll={() => {
          setSearch('');
          setOnlyExpenses(false);
          setCategory('all');
        }}
      />

      <Panel>
        <PanelHeading
          title="Transactions"
          subtitle="Resize below 640px (or toggle Device View) to inspect the phone card layout."
        />
        <PanelBleed>
          <Table
            ariaLabel="Transactions"
            rows={filtered}
            getRowId={(r) => r.id}
            sort={tableSort}
            onSortChange={setTableSort}
            selectable
            selectedIds={selectedIds}
            onSelectionChange={setSelectedIds}
            bulkActions={
              <Inline gap="2">
                <Button variant="secondary" size="sm" onClick={() => setSelectedIds([])}>
                  Archive
                </Button>
                <Button variant="danger" size="sm" onClick={() => setSelectedIds([])}>
                  Delete
                </Button>
              </Inline>
            }
            rowActions={(row) => (
              <ActionMenu
                title={row.title}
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
            columns={[
              {
                id: 'title',
                header: 'Merchant',
                cell: (r) => r.title,
                sortable: true,
                primary: true,
              },
              {
                id: 'category',
                header: 'Category',
                cell: (r) => <Badge tone="neutral">{r.category}</Badge>,
              },
              { id: 'date', header: 'Date', cell: (r) => r.date, sortable: true },
              {
                id: 'amount',
                header: 'Amount',
                align: 'end',
                sortable: true,
                cell: (r) => <Amount value={r.amountMinor} tone={r.tone} size="sm" />,
              },
            ]}
          />
        </PanelBleed>
      </Panel>
    </Stack>
  );
}

function GroupedTableShowcase() {
  const byCategory = new Map<string, SampleRecord[]>();
  for (const record of SAMPLE_RECORDS) {
    byCategory.set(record.category, [...(byCategory.get(record.category) ?? []), record]);
  }
  const groups = [...byCategory].map(([category, rows]) => ({
    id: category,
    label: category,
    summary: `${rows.length} ${rows.length === 1 ? 'item' : 'items'}`,
    rows,
  }));
  const columns = [
    { id: 'title', header: 'Merchant', cell: (r: SampleRecord) => r.title, primary: true },
    { id: 'date', header: 'Date', cell: (r: SampleRecord) => r.date },
    {
      id: 'amount',
      header: 'Amount',
      align: 'end' as const,
      cell: (r: SampleRecord) => <Amount value={r.amountMinor} tone={r.tone} size="sm" />,
    },
  ];
  return (
    <Panel>
      <PanelHeading
        title="Grouped by category"
        subtitle="Each group is a rowgroup with a header row (cards under 640px)."
      />
      <PanelBleed>
        <Table
          ariaLabel="Transactions by category"
          columns={columns}
          groups={groups}
          getRowId={(r) => r.id}
        />
      </PanelBleed>
    </Panel>
  );
}

export const TableGroupedRows: StoryObj = {
  name: 'Table with grouped rows',
  render: () => <GroupedTableShowcase />,
};

export const TableAndFilterBar: StoryObj = {
  render: () => <InteractiveTableAndFilters />,
};

export const ListsFeedsAndAccordion: StoryObj = {
  render: () => (
    <Grid columns="auto-fit" minItemWidth="18rem" gap="5">
      <Panel>
        <PanelHeading title="Recent activity" subtitle="Swipe on phone or open menu on desktop" />
        <PanelBleed>
          <List>
            {SAMPLE_RECORDS.slice(0, 3).map((rec) => (
              <ListItem
                key={rec.id}
                title={rec.title}
                subtitle={`${rec.category} · ${rec.date}`}
                leading={
                  <Badge tone={rec.tone === 'income' ? 'success' : 'neutral'}>{rec.category}</Badge>
                }
                trailing={<Amount value={rec.amountMinor} tone={rec.tone} size="sm" />}
                onPress={() => {}}
                swipeActions={[
                  { id: 'edit', label: 'Edit', icon: Pencil, onAction: () => {} },
                  {
                    id: 'delete',
                    label: 'Delete',
                    icon: Trash2,
                    tone: 'danger',
                    onAction: () => {},
                  },
                ]}
              />
            ))}
          </List>
        </PanelBleed>
      </Panel>

      <Stack gap="5">
        <Card>
          <Stack gap="3">
            <Heading level={3} size="section">
              Activity feed
            </Heading>
            <ActivityFeed
              items={[
                {
                  id: 'a1',
                  title: 'Monthly payroll settled',
                  description: 'Primary account',
                  timestamp: 'Today · 09:15',
                  icon: Wallet,
                  trailing: <Amount value={1850000} tone="income" size="sm" />,
                },
                {
                  id: 'a2',
                  title: 'Crescent Market receipt parsed',
                  description: 'Auto-categorised under Groceries',
                  timestamp: 'Yesterday · 19:40',
                  icon: Receipt,
                  trailing: <Amount value={24850} tone="expense" size="sm" />,
                },
              ]}
            />
          </Stack>
        </Card>

        <Accordion
          defaultExpandedKeys={['q1']}
          items={[
            {
              id: 'q1',
              title: 'How does RTL layout work?',
              content:
                'Every spacing, border, and alignment rule uses CSS logical properties so switching to Arabic mirrors layouts automatically.',
            },
            {
              id: 'q2',
              title: 'Can apps add domain tokens?',
              content:
                'Yes. Define namespaced custom properties such as --sifr-income or --zw-gold on top of library roles.',
            },
          ]}
        />
      </Stack>
    </Grid>
  ),
};

function PickersDemo() {
  const [date, setDate] = useState<string | null>('2026-04-15');
  const [range, setRange] = useState<DateRangeValue | null>({
    start: '2026-04-01',
    end: '2026-04-30',
  });
  const [period, setPeriod] = useState<PeriodValue>({
    granularity: 'month',
    year: 2026,
    month: 4,
  });

  return (
    <Card>
      <Stack gap="5">
        <Heading level={3} size="section">
          Date & period pickers
        </Heading>
        <Inline gap="4" align="center" wrap>
          <PeriodPicker value={period} onChange={setPeriod} />
          <Text variant="label" tone="muted">
            Selected: {JSON.stringify(period)}
          </Text>
        </Inline>
        <Grid columns="auto-fit" minItemWidth="16rem" gap="4">
          <DatePicker
            label="Transaction date"
            hint="Formats automatically for English and Arabic."
            value={date}
            onChange={setDate}
          />
          <DateRangePicker label="Export range" value={range} onChange={setRange} />
        </Grid>
      </Stack>
    </Card>
  );
}

export const DateAndPeriodPickers: StoryObj = {
  render: () => <PickersDemo />,
};

function ActiveFiltersShowcase() {
  const [filters, setFilters] = useState(['Groceries', 'This month', 'Card ending 4421']);
  return (
    <Stack gap="3">
      <Text variant="caption" tone="muted">
        Removable chips for applied filters with a Clear all action; renders nothing once empty.
      </Text>
      <ActiveFilters
        items={filters.map((label) => ({
          id: label,
          label,
          onRemove: () => setFilters((all) => all.filter((f) => f !== label)),
        }))}
        onClearAll={() => setFilters([])}
      />
      {filters.length === 0 && (
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setFilters(['Groceries', 'This month', 'Card ending 4421'])}
        >
          Reset filters
        </Button>
      )}
    </Stack>
  );
}

export const ActiveFilterChips: StoryObj = {
  name: 'ActiveFilters',
  render: () => <ActiveFiltersShowcase />,
};
