import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { Receipt, Sparkles, Trash2, TrendingUp, Wallet } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';
import {
  Accordion,
  ActivityFeed,
  Amount,
  Badge,
  Button,
  DatePicker,
  DateRangePicker,
  FilterBar,
  FilterChip,
  List,
  ListItem,
  PeriodPicker,
  ProgressBar,
  ProgressRing,
  SortMenu,
  Stat,
  Table,
  ThemeProvider,
  type PeriodValue,
  type TableSortState,
} from '../src/index.js';

async function expectNoAxeViolations(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: { 'color-contrast': { enabled: false } },
  });
  expect(results.violations).toEqual([]);
}

interface DemoRow {
  readonly id: string;
  readonly merchant: string;
  readonly category: string;
  readonly amountMinor: number;
}

const DEMO_ROWS: readonly DemoRow[] = [
  { id: 'r1', merchant: 'Crescent Market', category: 'Groceries', amountMinor: 14550 },
  { id: 'r2', merchant: 'Oasis Roasters', category: 'Coffee', amountMinor: 2800 },
  { id: 'r3', merchant: 'Metro Transit', category: 'Transport', amountMinor: 4200 },
];

describe('Phase 6 Data Display, Filters & Pickers', () => {
  it('renders Amount, Stat, ProgressBar, ProgressRing, Accordion, and ActivityFeed cleanly with axe', async () => {
    const user = userEvent.setup();

    const { container } = render(
      <ThemeProvider brand="sifr" locale="en" target="scoped" reducedMotion>
        <div>
          <Amount value={12550} currency="AED" tone="income" />
          <Amount value={4200} currency="AED" tone="expense" estimated />
          <Stat
            label="Monthly savings"
            numericValue={4850}
            animate
            hero
            icon={TrendingUp}
            delta={<Badge tone="success">+12%</Badge>}
            helperText="vs last month"
          />
          <ProgressBar label="Budget used" value={68} showValue tone="warning" />
          <ProgressBar aria-label="Syncing" indeterminate />
          <ProgressRing label="Goal" value={75} tone="success" />
          <Accordion
            items={[
              { id: 'a1', title: 'How currency conversion works', content: 'Rates update daily.' },
              { id: 'a2', title: 'Exporting records', content: 'Download CSV anytime.' },
            ]}
          />
          <ActivityFeed
            items={[
              {
                id: 'f1',
                title: 'Monthly salary received',
                description: 'Main account',
                timestamp: '2 hours ago',
                icon: Wallet,
                trailing: <Amount value={1200000} currency="AED" tone="income" size="sm" />,
              },
              {
                id: 'f2',
                title: 'Groceries logged',
                description: 'Crescent Market',
                timestamp: 'Yesterday',
                icon: Receipt,
              },
            ]}
          />
        </div>
      </ThemeProvider>,
    );

    expect(screen.getByText(/\+.*125\.50/)).toBeInTheDocument();
    expect(screen.getByText(/~−.*42\.00/)).toBeInTheDocument();
    expect(screen.getByText('4,850')).toBeInTheDocument();
    expect(screen.getByText('75%')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'How currency conversion works' }));
    expect(screen.getByText('Rates update daily.')).toBeVisible();

    await expectNoAxeViolations(container);
  });

  it('supports Table sorting, row selection, bulk actions, empty state, and card layout', async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();

    function TableHarness() {
      const [sort, setSort] = useState<TableSortState>({ columnId: 'merchant', direction: 'asc' });
      const [selected, setSelected] = useState<string[]>([]);
      const [layout, setLayout] = useState<'table' | 'cards'>('table');

      const sortedRows = [...DEMO_ROWS].sort((a, b) => {
        const dir = sort.direction === 'asc' ? 1 : -1;
        if (sort.columnId === 'amount') return (a.amountMinor - b.amountMinor) * dir;
        return a.merchant.localeCompare(b.merchant) * dir;
      });

      return (
        <ThemeProvider brand="sifr" locale="en" target="scoped">
          <div>
            <Button onClick={() => setLayout(layout === 'table' ? 'cards' : 'table')}>
              Toggle layout
            </Button>
            <Table
              ariaLabel="Recent transactions"
              rows={sortedRows}
              getRowId={(r) => r.id}
              sort={sort}
              onSortChange={setSort}
              selectable
              selectedIds={selected}
              onSelectionChange={setSelected}
              layout={layout}
              bulkActions={
                <Button variant="danger" size="sm" onClick={() => onDelete(selected)}>
                  Remove
                </Button>
              }
              columns={[
                {
                  id: 'merchant',
                  header: 'Merchant',
                  cell: (r) => r.merchant,
                  sortable: true,
                  primary: true,
                },
                { id: 'category', header: 'Category', cell: (r) => r.category },
                {
                  id: 'amount',
                  header: 'Amount',
                  align: 'end',
                  sortable: true,
                  cell: (r) => <Amount value={r.amountMinor} tone="expense" size="sm" />,
                },
              ]}
            />
          </div>
        </ThemeProvider>
      );
    }

    const { container } = render(<TableHarness />);

    const merchantHeader = screen.getByRole('columnheader', { name: /Merchant/i });
    expect(merchantHeader).toHaveAttribute('aria-sort', 'ascending');

    await user.click(screen.getByRole('button', { name: /Merchant/i }));
    expect(merchantHeader).toHaveAttribute('aria-sort', 'descending');

    const rowCheckboxes = screen.getAllByRole('checkbox', { name: 'Select row' });
    await user.click(rowCheckboxes[0]!);
    expect(screen.getByText('1 selected')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Remove' }));
    expect(onDelete).toHaveBeenCalledWith(['r2']);

    await user.click(screen.getByRole('checkbox', { name: 'Select all rows' }));
    expect(screen.getByText('3 selected')).toBeInTheDocument();

    await expectNoAxeViolations(container);

    // Switch to phone card layout
    await user.click(screen.getByRole('button', { name: 'Toggle layout' }));
    expect(screen.getByRole('list', { name: 'Recent transactions' })).toBeInTheDocument();
    await expectNoAxeViolations(container);
  });

  it('renders Table empty state and loading skeletons cleanly', async () => {
    const { rerender, container } = render(
      <ThemeProvider brand="zewar" locale="en" target="scoped">
        <Table
          ariaLabel="Vault items"
          rows={[]}
          getRowId={(r: DemoRow) => r.id}
          columns={[{ id: 'merchant', header: 'Item', cell: (r) => r.merchant }]}
        />
      </ThemeProvider>,
    );

    expect(screen.getByText('No results')).toBeInTheDocument();
    await expectNoAxeViolations(container);

    rerender(
      <ThemeProvider brand="zewar" locale="en" target="scoped">
        <Table
          ariaLabel="Vault items"
          loading
          skeletonRows={3}
          rows={[]}
          getRowId={(r: DemoRow) => r.id}
          columns={[{ id: 'merchant', header: 'Item', cell: (r) => r.merchant }]}
        />
      </ThemeProvider>,
    );
    expect(screen.queryByText('No results')).not.toBeInTheDocument();
  });

  it('supports List swipe action fallback, FilterBar, SortMenu, and ActiveFilters', async () => {
    const user = userEvent.setup();
    const onDelete = vi.fn();

    function FilterAndListHarness() {
      const [search, setSearch] = useState('');
      const [groceriesOnly, setGroceriesOnly] = useState(true);
      const [sort, setSort] = useState('date');

      const activeFilters = groceriesOnly
        ? [{ id: 'cat', label: 'Category: Groceries', onRemove: () => setGroceriesOnly(false) }]
        : [];

      return (
        <ThemeProvider brand="khabar" locale="en" target="scoped">
          <div>
            <FilterBar
              searchValue={search}
              onSearchChange={setSearch}
              quickFilters={
                <FilterChip
                  label="Groceries"
                  selected={groceriesOnly}
                  onToggle={setGroceriesOnly}
                />
              }
              sort={
                <SortMenu
                  value={sort}
                  onChange={setSort}
                  options={[
                    { value: 'date', label: 'Newest' },
                    { value: 'amount', label: 'Highest' },
                  ]}
                />
              }
              activeFilters={activeFilters}
              onClearAll={() => {
                setSearch('');
                setGroceriesOnly(false);
              }}
            />
            <List>
              <ListItem
                title="Crescent Market"
                subtitle="Groceries · Card"
                leading={<Badge tone="info">22K</Badge>}
                trailing={<Amount value={14550} tone="expense" size="sm" />}
                swipeActions={[
                  {
                    id: 'delete',
                    label: 'Delete',
                    icon: Trash2,
                    tone: 'danger',
                    onAction: onDelete,
                  },
                ]}
              />
            </List>
          </div>
        </ThemeProvider>
      );
    }

    const { container } = render(<FilterAndListHarness />);

    expect(screen.getByText('1 active filter')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Clear all' }));
    expect(screen.queryByText('1 active filter')).not.toBeInTheDocument();

    // Trigger accessible ActionMenu fallback for swipeActions
    await user.click(screen.getByRole('button', { name: /More: Crescent Market/i }));
    await user.click(screen.getByRole('menuitem', { name: 'Delete' }));
    expect(onDelete).toHaveBeenCalledTimes(1);

    await expectNoAxeViolations(container);
  });

  it('supports DatePicker, DateRangePicker, and PeriodPicker in English and Arabic RTL', async () => {
    const user = userEvent.setup();

    function PickersHarness() {
      const [period, setPeriod] = useState<PeriodValue>({
        granularity: 'month',
        year: 2026,
        month: 3,
      });

      return (
        <ThemeProvider brand="sifr" locale="en" target="scoped">
          <div>
            <DatePicker label="Transaction date" defaultValue="2026-03-15" />
            <DateRangePicker
              label="Statement window"
              defaultValue={{ start: '2026-03-01', end: '2026-03-31' }}
            />
            <PeriodPicker value={period} onChange={setPeriod} />
          </div>
        </ThemeProvider>
      );
    }

    const { container } = render(<PickersHarness />);

    expect(screen.getByRole('button', { name: /March 2026/i })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next period' }));
    expect(screen.getByRole('button', { name: /April 2026/i })).toBeInTheDocument();

    // Switch to quarter granularity inside popover and pick Q2
    await user.click(screen.getByRole('button', { name: /April 2026/i }));
    await user.click(screen.getByRole('radio', { name: 'Quarter' }));
    await user.click(screen.getByRole('button', { name: 'Q2' }));
    expect(screen.getByRole('button', { name: /Q2 2026/i })).toBeInTheDocument();

    await expectNoAxeViolations(container);

    // Verify Arabic RTL PeriodPicker uses messages catalogue for quarter label
    const { container: arContainer } = render(
      <ThemeProvider brand="sifr" locale="ar" target="scoped">
        <PeriodPicker
          value={{ granularity: 'quarter', year: 2026, quarter: 2 }}
          onChange={() => {}}
        />
      </ThemeProvider>,
    );
    expect(arContainer.textContent).toContain('الربع 2');
    await expectNoAxeViolations(arContainer);
  });
});
