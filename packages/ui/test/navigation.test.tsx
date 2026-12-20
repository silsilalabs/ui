import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { Home, List, Settings, Wallet } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';
import {
  AppShell,
  BottomNav,
  Breadcrumbs,
  Button,
  Link,
  LoginForm,
  Pagination,
  SegmentedControl,
  Tabs,
  ThemeProvider,
} from '../src/index.js';

async function expectNoAxeViolations(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: { 'color-contrast': { enabled: false } },
  });
  expect(results.violations).toEqual([]);
}

describe('Phase 5 Navigation, Shell & LoginForm', () => {
  it('renders AppShell, Sidebar, BottomNav, TopBar, Breadcrumbs, Tabs, SegmentedControl, Pagination, Link cleanly with axe', async () => {
    const user = userEvent.setup();

    function ShellHarness() {
      const [tab, setTab] = useState('all');
      const [page, setPage] = useState(2);

      const items = [
        { id: 'home', label: 'Home', icon: Home, active: true, onClick: () => {} },
        { id: 'activity', label: 'Activity', icon: List, badge: 3, onClick: () => {} },
        { id: 'accounts', label: 'Accounts', icon: Wallet, onClick: () => {} },
        { id: 'settings', label: 'Settings', icon: Settings, onClick: () => {} },
      ];

      return (
        <ThemeProvider brand="sifr" locale="en" target="scoped" messages={{ app: 'Sifr' }}>
          <AppShell
            sidebarGroups={[{ id: 'main', label: 'Workspace', items }]}
            topBar={{
              title: 'Activity',
              onBack: () => {},
              actions: <Button variant="primary">Add</Button>,
            }}
          >
            <Breadcrumbs items={[{ label: 'Home', href: '#/' }, { label: 'Activity' }]} />
            <SegmentedControl
              aria-label="Filter type"
              value={tab}
              onChange={setTab}
              options={[
                { value: 'all', label: 'All' },
                { value: 'income', label: 'Income' },
              ]}
            />
            <Tabs
              aria-label="Views"
              items={[
                { id: 'overview', label: 'Overview', content: <p>Overview panel</p> },
                { id: 'details', label: 'Details', content: <p>Details panel</p> },
              ]}
            />
            <Pagination page={page} totalPages={5} onPageChange={setPage} />
            <Link href="https://silsilalabs.com" external>
              Silsila Labs
            </Link>
            <BottomNav items={items} fixed={false} aria-label="Secondary preview nav" />
          </AppShell>
        </ThemeProvider>
      );
    }

    const { container } = render(<ShellHarness />);

    await user.click(screen.getByRole('radio', { name: 'Income' }));
    expect(screen.getByRole('radio', { name: 'Income' })).toHaveAttribute('aria-checked', 'true');

    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText('Page 3 of 5')).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Details' }));
    expect(screen.getByText('Details panel')).toBeInTheDocument();

    await expectNoAxeViolations(container);
  });

  it('validates LoginForm email and transitions to Check your email state on magic-link submit', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);

    const { container } = render(
      <ThemeProvider
        brand="zewar"
        locale="en"
        target="scoped"
        messages={{ app: 'Zewar', appFull: 'Zewar Jewellery Portfolio' }}
      >
        <LoginForm
          mode="magic-link"
          googleSlot={
            <Button variant="ghost" fullWidth>
              Continue with Google
            </Button>
          }
          onSubmit={onSubmit}
        />
      </ThemeProvider>,
    );

    // Submit empty -> localized required error
    await user.click(screen.getByRole('button', { name: 'Email me a sign-in link' }));
    expect(screen.getByRole('alert')).toHaveTextContent('This field is required.');
    expect(onSubmit).not.toHaveBeenCalled();

    // Valid email -> submit -> check-your-email state
    await user.type(screen.getByLabelText(/Email/), 'demo@example.com');
    await user.click(screen.getByRole('button', { name: 'Email me a sign-in link' }));
    expect(onSubmit).toHaveBeenCalledWith({ email: 'demo@example.com' });
    expect(await screen.findByText('Check your email')).toBeInTheDocument();
    expect(screen.getByText(/demo@example\.com/)).toBeInTheDocument();

    await expectNoAxeViolations(container);
  });
});
