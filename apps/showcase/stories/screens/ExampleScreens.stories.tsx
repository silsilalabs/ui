import { useState, type FormEvent } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Archive,
  BarChart3,
  CreditCard,
  Home,
  List as ListIcon,
  Pencil,
  Plus,
  Receipt,
  Settings as SettingsIcon,
  Sparkles,
  Trash2,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import {
  ActionMenu,
  ActivityFeed,
  Alert,
  Amount,
  AppShell,
  Badge,
  Breadcrumbs,
  Button,
  Card,
  ColorSwatchPicker,
  ConfirmDialog,
  DatePicker,
  EmptyState,
  ErrorState,
  FileDrop,
  FilterBar,
  FilterChip,
  Form,
  Grid,
  Heading,
  Inline,
  List,
  ListItem,
  LoginForm,
  Logo,
  MoneyField,
  OfflineBanner,
  Pagination,
  Panel,
  PanelBleed,
  PanelBody,
  PanelFooter,
  PanelHeading,
  PeriodPicker,
  ProgressBar,
  ProgressRing,
  rules,
  SegmentedControl,
  Select,
  SortMenu,
  Stack,
  Stat,
  Switch,
  Table,
  TagInput,
  Text,
  TextField,
  ToastProvider,
  useMessages,
  useTheme,
  useToast,
  validateFields,
  type PeriodValue,
  type TableSortState,
} from '@silsilalabs/ui';

const meta: Meta = {
  title: 'Screens/Example Screens',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Seven complete application screens composed strictly from `@silsilalabs/ui` components with zero app-specific CSS. These stories also serve as the Playwright visual and accessibility regression suite across phone (390×844) and desktop (1440×900), light and dark, English LTR and Arabic RTL.',
      },
    },
  },
};

export default meta;

function useDemoNav(activeId: string) {
  const { brand, resolvedTheme } = useTheme();
  const logoBrand =
    brand === 'sabr' ? 'sabr' : brand === 'sifr' || brand === 'qadr' ? 'qadr' : 'silsila';
  const logoVariant = resolvedTheme === 'light' ? 'lockup' : 'lockup-on-dark';

  const items = [
    { id: 'home', label: 'Home', icon: Home, active: activeId === 'home', onClick: () => {} },
    {
      id: 'activity',
      label: 'Activity',
      icon: ListIcon,
      badge: 4,
      active: activeId === 'activity',
      onClick: () => {},
    },
    {
      id: 'ledger',
      label: 'Ledger',
      icon: BarChart3,
      active: activeId === 'ledger',
      onClick: () => {},
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: SettingsIcon,
      active: activeId === 'settings',
      onClick: () => {},
    },
  ];

  return {
    brand: <Logo brand={logoBrand} variant={logoVariant} size="sm" />,
    sidebarGroups: [{ id: 'workspace', label: 'Workspace', items }],
  };
}

interface DemoTx {
  readonly id: string;
  readonly merchant: string;
  readonly account: string;
  readonly category: string;
  readonly date: string;
  readonly amountMinor: number;
  readonly tone: 'income' | 'expense';
}

const DEMO_TXS: readonly DemoTx[] = [
  {
    id: 'tx-1',
    merchant: 'Crescent Market',
    account: 'Everyday Card',
    category: 'Groceries',
    date: '2026-04-14',
    amountMinor: 24850,
    tone: 'expense',
  },
  {
    id: 'tx-2',
    merchant: 'Monthly Payroll',
    account: 'Main Account',
    category: 'Salary',
    date: '2026-04-01',
    amountMinor: 1850000,
    tone: 'income',
  },
  {
    id: 'tx-3',
    merchant: 'Oasis Roasters',
    account: 'Everyday Card',
    category: 'Dining',
    date: '2026-04-12',
    amountMinor: 4200,
    tone: 'expense',
  },
  {
    id: 'tx-4',
    merchant: 'Metro Transit',
    account: 'Transit Wallet',
    category: 'Transport',
    date: '2026-04-10',
    amountMinor: 18000,
    tone: 'expense',
  },
  {
    id: 'tx-5',
    merchant: 'Palm Pharmacy',
    account: 'Everyday Card',
    category: 'Health',
    date: '2026-04-08',
    amountMinor: 9600,
    tone: 'expense',
  },
];

/* -------------------------------------------------------------------------- */
/* 1. Login Screen                                                            */
/* -------------------------------------------------------------------------- */

function LoginScreenView() {
  const { brand, resolvedTheme } = useTheme();
  const { t } = useMessages();
  const logoBrand =
    brand === 'sabr' ? 'sabr' : brand === 'sifr' || brand === 'qadr' ? 'qadr' : 'silsila';
  const logoVariant = resolvedTheme === 'light' ? 'lockup' : 'lockup-on-dark';

  return (
    <main
      style={{
        minBlockSize: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'var(--sl-space-4)',
        backgroundColor: 'var(--sl-canvas)',
      }}
    >
      <LoginForm
        headingLevel={1}
        logo={<Logo brand={logoBrand} variant={logoVariant} size="md" />}
        googleSlot={
          <Button variant="secondary" fullWidth>
            {t('auth.continueWithGoogle')}
          </Button>
        }
        onSubmit={async () => {}}
      />
    </main>
  );
}

export const Login: StoryObj = {
  render: () => <LoginScreenView />,
};

/* -------------------------------------------------------------------------- */
/* 2. Home Dashboard                                                          */
/* -------------------------------------------------------------------------- */

function HomeDashboardView() {
  const nav = useDemoNav('home');
  const [period, setPeriod] = useState<PeriodValue>({
    granularity: 'month',
    year: 2026,
    month: 4,
  });

  return (
    <AppShell
      brand={nav.brand}
      sidebarGroups={nav.sidebarGroups}
      topBar={{
        title: 'Overview',
        actions: (
          <Button variant="primary" size="sm" leadingIcon={Plus}>
            Add entry
          </Button>
        ),
      }}
    >
      <Stack gap="6">
        <Inline justify="between" align="center" gap="3" wrap>
          <PeriodPicker value={period} onChange={setPeriod} />
          <Badge tone="success">All accounts synced</Badge>
        </Inline>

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
            label="Monthly income"
            value={<Amount value={1850000} currency="AED" tone="income" size="lg" />}
            icon={TrendingUp}
            helperText="2 deposits settled"
          />
          <Stat
            label="Monthly spend"
            value={<Amount value={566500} currency="AED" tone="expense" size="lg" />}
            icon={CreditCard}
            helperText="31% of budget"
          />
        </Grid>

        <Grid columns="auto-fit" minItemWidth="18rem" gap="5">
          <Card>
            <Stack gap="4">
              <Heading level={2} size="section">
                Category pacing
              </Heading>
              <ProgressBar label="Groceries" value={64} showValue />
              <ProgressBar label="Dining" value={86} showValue tone="warning" />
              <ProgressBar label="Transport" value={42} showValue tone="success" />
              <Inline gap="6" wrap>
                <ProgressRing label="Savings goal" value={78} tone="success" />
                <ProgressRing label="Emergency fund" value={62} />
              </Inline>
            </Stack>
          </Card>

          <Card>
            <Stack gap="3">
              <Heading level={2} size="section">
                Recent updates
              </Heading>
              <ActivityFeed
                items={[
                  {
                    id: 'u1',
                    title: 'Monthly payroll settled',
                    description: 'Main Account',
                    timestamp: 'Today · 09:15',
                    icon: Wallet,
                    trailing: <Amount value={1850000} tone="income" size="sm" />,
                  },
                  {
                    id: 'u2',
                    title: 'Crescent Market receipt saved',
                    description: 'Groceries · Everyday Card',
                    timestamp: 'Yesterday · 19:40',
                    icon: Receipt,
                    trailing: <Amount value={24850} tone="expense" size="sm" />,
                  },
                  {
                    id: 'u3',
                    title: 'Spot valuation refreshed',
                    description: 'Portfolio holdings updated',
                    timestamp: '2 days ago',
                    icon: Sparkles,
                  },
                ]}
              />
            </Stack>
          </Card>
        </Grid>
      </Stack>
    </AppShell>
  );
}

export const HomeDashboard: StoryObj = {
  render: () => <HomeDashboardView />,
};

/* -------------------------------------------------------------------------- */
/* 3. List with Filters                                                       */
/* -------------------------------------------------------------------------- */

function ListWithFiltersView() {
  const nav = useDemoNav('activity');
  const [search, setSearch] = useState('');
  const [onlyExpenses, setOnlyExpenses] = useState(true);
  const [category, setCategory] = useState('all');
  const [sort, setSort] = useState<'date' | 'amount'>('date');

  const filtered = DEMO_TXS.filter((tx) => {
    if (onlyExpenses && tx.tone !== 'expense') return false;
    if (category !== 'all' && tx.category !== category) return false;
    if (search && !tx.merchant.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  }).sort((a, b) =>
    sort === 'amount' ? b.amountMinor - a.amountMinor : b.date.localeCompare(a.date),
  );

  const activeFilters = [
    ...(onlyExpenses
      ? [{ id: 'exp', label: 'Expenses only', onRemove: () => setOnlyExpenses(false) }]
      : []),
    ...(category !== 'all'
      ? [{ id: 'cat', label: `Category: ${category}`, onRemove: () => setCategory('all') }]
      : []),
  ];

  return (
    <AppShell brand={nav.brand} sidebarGroups={nav.sidebarGroups} topBar={{ title: 'Activity' }}>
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
                { value: 'Health', label: 'Health' },
              ]}
            />
          }
          sort={
            <SortMenu
              value={sort}
              onChange={setSort}
              options={[
                { value: 'date', label: 'Newest' },
                { value: 'amount', label: 'Largest' },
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
          <PanelHeading title="Entries" subtitle={`${filtered.length} matching records`} />
          <PanelBleed>
            {filtered.length === 0 ? (
              <EmptyState
                variant="no-filter-matches"
                action={
                  <Button
                    variant="secondary"
                    onClick={() => {
                      setSearch('');
                      setOnlyExpenses(false);
                      setCategory('all');
                    }}
                  >
                    Clear filters
                  </Button>
                }
              />
            ) : (
              <List>
                {filtered.map((tx) => (
                  <ListItem
                    key={tx.id}
                    title={tx.merchant}
                    subtitle={`${tx.category} · ${tx.account}`}
                    meta={tx.date}
                    leading={
                      <Badge tone={tx.tone === 'income' ? 'success' : 'neutral'}>
                        {tx.category}
                      </Badge>
                    }
                    trailing={<Amount value={tx.amountMinor} tone={tx.tone} size="sm" />}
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
            )}
          </PanelBleed>
        </Panel>
      </Stack>
    </AppShell>
  );
}

export const ListWithFilters: StoryObj = {
  render: () => <ListWithFiltersView />,
};

/* -------------------------------------------------------------------------- */
/* 4. Table with Bulk Actions                                                 */
/* -------------------------------------------------------------------------- */

function TableWithBulkActionsView() {
  const nav = useDemoNav('ledger');
  const [sort, setSort] = useState<TableSortState>({ columnId: 'date', direction: 'desc' });
  const [selectedIds, setSelectedIds] = useState<string[]>(['tx-1', 'tx-3']);
  const [page, setPage] = useState(1);

  const sorted = [...DEMO_TXS].sort((a, b) => {
    const dir = sort.direction === 'asc' ? 1 : -1;
    if (sort.columnId === 'amount') return (a.amountMinor - b.amountMinor) * dir;
    if (sort.columnId === 'merchant') return a.merchant.localeCompare(b.merchant) * dir;
    return a.date.localeCompare(b.date) * dir;
  });

  return (
    <AppShell
      brand={nav.brand}
      sidebarGroups={nav.sidebarGroups}
      topBar={{
        title: 'Ledger',
        actions: (
          <Button variant="primary" size="sm" leadingIcon={Plus}>
            New record
          </Button>
        ),
      }}
    >
      <Stack gap="4">
        <Breadcrumbs items={[{ label: 'Workspace', href: '#/' }, { label: 'Ledger' }]} />
        <Panel>
          <PanelHeading
            title="All transactions"
            subtitle="Sortable table on desktop; stacked card list under 640px."
          />
          <PanelBleed>
            <Table
              ariaLabel="Ledger transactions"
              rows={sorted}
              getRowId={(r) => r.id}
              sort={sort}
              onSortChange={setSort}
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
                  title={row.merchant}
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
                  id: 'merchant',
                  header: 'Merchant',
                  primary: true,
                  sortable: true,
                  cell: (r) => r.merchant,
                },
                { id: 'account', header: 'Account', cell: (r) => r.account },
                {
                  id: 'category',
                  header: 'Category',
                  cell: (r) => <Badge tone="neutral">{r.category}</Badge>,
                },
                { id: 'date', header: 'Date', sortable: true, cell: (r) => r.date },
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
          <PanelFooter>
            <Pagination page={page} totalPages={4} onPageChange={setPage} />
          </PanelFooter>
        </Panel>
      </Stack>
    </AppShell>
  );
}

export const TableWithBulkActions: StoryObj = {
  render: () => <TableWithBulkActionsView />,
};

/* -------------------------------------------------------------------------- */
/* 5. Form with Validation                                                    */
/* -------------------------------------------------------------------------- */

function FormWithValidationInner() {
  const nav = useDemoNav('activity');
  const messages = useMessages();
  const { t } = messages;
  const toast = useToast();
  const [merchant, setMerchant] = useState('');
  const [amountMinor, setAmountMinor] = useState<number | null>(null);
  const [date, setDate] = useState<string | null>('2026-04-15');
  const [category, setCategory] = useState('groceries');
  const [tags, setTags] = useState<string[]>(['monthly']);
  const [errors, setErrors] = useState<Record<string, string | undefined>>({
    merchant: t('validation.required'),
  });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const next = validateFields(
      { merchant, amount: amountMinor !== null ? String(amountMinor) : '' },
      {
        merchant: [rules.required(), rules.minLength(2)],
        amount: [rules.required()],
      },
      messages,
    );
    setErrors(next);
    if (Object.values(next).every((msg) => !msg)) {
      toast.saved();
    }
  }

  return (
    <AppShell
      brand={nav.brand}
      sidebarGroups={nav.sidebarGroups}
      topBar={{ title: 'Add transaction', onBack: () => {} }}
    >
      <div style={{ maxInlineSize: '42rem' }}>
        <Panel>
          <PanelHeading
            title="Transaction details"
            subtitle="Validation messages come directly from @silsilalabs/messages."
          />
          <Form onSubmit={handleSubmit}>
            <PanelBody>
              <Stack gap="4">
                <TextField
                  label="Merchant"
                  required
                  value={merchant}
                  onChange={(e) => setMerchant(e.target.value)}
                  placeholder="e.g. Crescent Market"
                  {...(errors['merchant'] ? { error: errors['merchant'] } : {})}
                />
                <Grid columns="auto-fit" minItemWidth="13rem" gap="4">
                  <MoneyField
                    label="Amount"
                    required
                    currency="AED"
                    value={amountMinor}
                    onChange={setAmountMinor}
                    {...(errors['amount'] ? { error: errors['amount'] } : {})}
                  />
                  <DatePicker label="Date" value={date} onChange={setDate} required />
                </Grid>
                <Select
                  label="Category"
                  value={category}
                  onChange={setCategory}
                  options={[
                    { value: 'groceries', label: 'Groceries' },
                    { value: 'dining', label: 'Dining' },
                    { value: 'transport', label: 'Transport' },
                    { value: 'utilities', label: 'Utilities' },
                  ]}
                />
                <TagInput label="Tags" values={tags} onChange={setTags} />
                <FileDrop
                  label="Receipt attachment"
                  accept="image/*,application/pdf"
                  onFiles={() => {}}
                />
              </Stack>
            </PanelBody>
            <PanelFooter>
              <Inline justify="end" gap="2">
                <Button variant="secondary" type="button">
                  {t('action.cancel')}
                </Button>
                <Button variant="primary" type="submit">
                  {t('action.save')}
                </Button>
              </Inline>
            </PanelFooter>
          </Form>
        </Panel>
      </div>
    </AppShell>
  );
}

export const FormWithValidation: StoryObj = {
  render: () => (
    <ToastProvider>
      <FormWithValidationInner />
    </ToastProvider>
  ),
};

/* -------------------------------------------------------------------------- */
/* 6. Settings Screen                                                         */
/* -------------------------------------------------------------------------- */

function SettingsScreenInner() {
  const nav = useDemoNav('settings');
  const toast = useToast();
  const [appearance, setAppearance] = useState('system');
  const [currency, setCurrency] = useState('AED');
  const [accent, setAccent] = useState('#58305E');
  const [biometrics, setBiometrics] = useState(true);
  const [weeklyDigest, setWeeklyDigest] = useState(false);
  const [signOutOpen, setSignOutOpen] = useState(false);

  return (
    <AppShell brand={nav.brand} sidebarGroups={nav.sidebarGroups} topBar={{ title: 'Settings' }}>
      <Stack gap="5" style={{ maxInlineSize: '46rem' }}>
        <Panel>
          <PanelHeading title="Appearance & locale" subtitle="Stored locally on this device" />
          <PanelBody>
            <Stack gap="4">
              <SegmentedControl
                aria-label="Theme preference"
                value={appearance}
                onChange={setAppearance}
                options={[
                  { value: 'light', label: 'Light' },
                  { value: 'dark', label: 'Dark' },
                  { value: 'system', label: 'System' },
                ]}
              />
              <Select
                label="Default currency"
                value={currency}
                onChange={setCurrency}
                options={[
                  { value: 'AED', label: 'AED — UAE Dirham' },
                  { value: 'USD', label: 'USD — US Dollar' },
                  { value: 'EUR', label: 'EUR — Euro' },
                ]}
              />
              <ColorSwatchPicker
                label="Profile colour"
                value={accent}
                onChange={setAccent}
                colors={[
                  { value: '#58305E', label: 'Plum' },
                  { value: '#1B4D7A', label: 'Sapphire' },
                  { value: '#7C2345', label: 'Claret' },
                  { value: '#0F6B5D', label: 'Teal' },
                  { value: '#B45309', label: 'Amber' },
                ]}
              />
            </Stack>
          </PanelBody>
        </Panel>

        <Panel>
          <PanelHeading title="Security & notifications" />
          <PanelBody>
            <Stack gap="4">
              <Switch
                label="Require device unlock"
                description="Prompt for fingerprint or passcode when returning to the app."
                isSelected={biometrics}
                onChange={setBiometrics}
              />
              <Switch
                label="Weekly summary email"
                description="Receive a digest of spending and upcoming bills every Sunday."
                isSelected={weeklyDigest}
                onChange={setWeeklyDigest}
              />
            </Stack>
          </PanelBody>
          <PanelFooter>
            <Inline justify="between" align="center" gap="3" wrap>
              <Button variant="danger" onClick={() => setSignOutOpen(true)}>
                Sign out
              </Button>
              <Button variant="primary" onClick={() => toast.saved()}>
                Save preferences
              </Button>
            </Inline>
          </PanelFooter>
        </Panel>
      </Stack>

      <ConfirmDialog
        open={signOutOpen}
        onOpenChange={setSignOutOpen}
        preset="sign-out"
        onConfirm={() => setSignOutOpen(false)}
      />
    </AppShell>
  );
}

export const Settings: StoryObj = {
  render: () => (
    <ToastProvider>
      <SettingsScreenInner />
    </ToastProvider>
  ),
};

/* -------------------------------------------------------------------------- */
/* 7. Empty & Error States                                                    */
/* -------------------------------------------------------------------------- */

function EmptyAndErrorView() {
  const nav = useDemoNav('home');

  return (
    <AppShell
      brand={nav.brand}
      sidebarGroups={nav.sidebarGroups}
      topBar={{ title: 'Status & Fallbacks' }}
    >
      <Stack gap="5">
        <OfflineBanner forceVisible onRetry={() => {}} />
        <Alert tone="warning" title="Scheduled maintenance">
          Automatic bank imports pause for 15 minutes at midnight UTC.
        </Alert>
        <Grid columns="auto-fit" minItemWidth="18rem" gap="4">
          <Card>
            <EmptyState
              variant="default"
              headingLevel={2}
              action={<Button variant="primary">Create first entry</Button>}
            />
          </Card>
          <Card>
            <ErrorState variant="server" headingLevel={2} onRetry={() => {}} />
          </Card>
        </Grid>
      </Stack>
    </AppShell>
  );
}

export const EmptyAndError: StoryObj = {
  render: () => <EmptyAndErrorView />,
};
