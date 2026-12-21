import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { BarChart3, Home, List, MoreHorizontal, Settings, Wallet } from 'lucide-react';
import {
  AppShell,
  BottomNav,
  Breadcrumbs,
  Button,
  Card,
  Divider,
  Heading,
  Link,
  Logo,
  LoginForm,
  Pagination,
  SegmentedControl,
  Sheet,
  Stack,
  Tabs,
  Text,
  useTheme,
} from '@silsilalabs/ui';

const meta: Meta = {
  title: 'Components/Navigation, Shell & Sign-in',
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          '`AppShell` switches from a collapsible `Sidebar` on desktop (`>=1024px`) to a fixed `BottomNav` with always-visible labels and safe-area insets below `1024px`. `LoginForm` has zero backend dependencies and reads all copy from `@silsilalabs/messages`.',
      },
    },
  },
};

export default meta;

function ShellShowcase() {
  const { brand, resolvedTheme } = useTheme();
  const [active, setActive] = useState('home');
  const [collapsed, setCollapsed] = useState(false);
  const [segment, setSegment] = useState('month');
  const [page, setPage] = useState(1);

  const logoBrand =
    brand === 'sabr' ? 'sabr' : brand === 'sifr' || brand === 'qadr' ? 'qadr' : 'silsila';
  const logoVariant = resolvedTheme === 'light' ? 'lockup' : 'lockup-on-dark';

  const items = [
    {
      id: 'home',
      label: 'Home',
      icon: Home,
      active: active === 'home',
      onClick: () => setActive('home'),
    },
    {
      id: 'activity',
      label: 'Activity',
      icon: List,
      badge: 4,
      active: active === 'activity',
      onClick: () => setActive('activity'),
    },
    {
      id: 'accounts',
      label: 'Accounts',
      icon: Wallet,
      active: active === 'accounts',
      onClick: () => setActive('accounts'),
    },
    {
      id: 'insights',
      label: 'Insights',
      icon: BarChart3,
      active: active === 'insights',
      onClick: () => setActive('insights'),
    },
    {
      id: 'more',
      label: 'More',
      icon: MoreHorizontal,
      active: active === 'more',
      onClick: () => setActive('more'),
    },
  ];

  return (
    <AppShell
      brand={<Logo brand={logoBrand} variant={logoVariant} size="sm" />}
      sidebarCollapsed={collapsed}
      onToggleSidebar={() => setCollapsed((c) => !c)}
      sidebarGroups={[
        { id: 'primary', label: 'Workspace', items: items.slice(0, 4) },
        {
          id: 'other',
          label: 'System',
          items: [
            {
              id: 'settings',
              label: 'Settings',
              icon: Settings,
              active: active === 'settings',
              onClick: () => setActive('settings'),
            },
          ],
        },
      ]}
      bottomNavItems={items}
      topBar={{
        title: active.charAt(0).toUpperCase() + active.slice(1),
        subtitle: 'Resize below 1024px to see BottomNav',
        actions: (
          <Button variant="primary" size="sm">
            New entry
          </Button>
        ),
      }}
    >
      <Stack gap="5" style={{ maxInlineSize: '52rem' }}>
        <Breadcrumbs items={[{ label: 'Workspace', href: '#/' }, { label: active }]} />

        <SegmentedControl
          aria-label="Period"
          value={segment}
          onChange={setSegment}
          options={[
            { value: 'week', label: 'Week' },
            { value: 'month', label: 'Month' },
            { value: 'year', label: 'Year' },
          ]}
        />

        <Tabs
          aria-label="Section tabs"
          items={[
            {
              id: 'summary',
              label: 'Summary',
              badge: 12,
              content: (
                <Card>
                  <Stack gap="2">
                    <Heading level={3} size="section">
                      Active route: {active}
                    </Heading>
                    <Text variant="body" tone="muted">
                      Tabs, SegmentedControl, Breadcrumbs, Sidebar, and BottomNav all use logical
                      CSS for Arabic RTL.
                    </Text>
                    <Link href="https://silsilalabs.com" external>
                      Visit Silsila Labs
                    </Link>
                  </Stack>
                </Card>
              ),
            },
            {
              id: 'history',
              label: 'History',
              content: (
                <Card>
                  <Pagination page={page} totalPages={8} onPageChange={setPage} />
                </Card>
              ),
            },
          ]}
        />

        <Divider label="Standalone BottomNav preview" />
        <BottomNav items={items} fixed={false} aria-label="Bottom nav preview" />
      </Stack>
    </AppShell>
  );
}

export const ResponsiveAppShell: StoryObj = {
  render: () => <ShellShowcase />,
};

function SignInMagicLinkDemo() {
  const { brand, resolvedTheme } = useTheme();
  const logoBrand =
    brand === 'sabr' ? 'sabr' : brand === 'sifr' || brand === 'qadr' ? 'qadr' : 'silsila';
  const logoVariant = resolvedTheme === 'light' ? 'lockup' : 'lockup-on-dark';

  return (
    <LoginForm
      mode="magic-link"
      logo={<Logo brand={logoBrand} variant={logoVariant} size="sm" />}
      googleSlot={
        <Button variant="ghost" fullWidth>
          Continue with Google
        </Button>
      }
      footer={
        <Button variant="text" size="sm">
          Explore the demo
        </Button>
      }
      onSubmit={async () => {
        await new Promise((r) => setTimeout(r, 300));
      }}
    />
  );
}

export const SignInMagicLink: StoryObj = {
  parameters: { layout: 'padded' },
  render: () => <SignInMagicLinkDemo />,
};

export const SignInPassword: StoryObj = {
  parameters: { layout: 'padded' },
  render: () => (
    <LoginForm
      mode="password"
      onSubmit={async () => {
        await new Promise((r) => setTimeout(r, 300));
      }}
    />
  ),
};

function BottomNavMoreShowcase() {
  const [moreOpen, setMoreOpen] = useState(false);
  return (
    <Stack gap="3" style={{ padding: 'var(--sl-space-4)' }}>
      <Text variant="caption" tone="muted">
        The More item is a disclosure: it renders a button with aria-expanded, aria-haspopup and
        (while open) aria-controls pointing at the sheet.
      </Text>
      <BottomNav
        fixed={false}
        items={[
          { id: 'home', label: 'Home', icon: Home, href: '#home', active: !moreOpen },
          { id: 'activity', label: 'Activity', icon: List, href: '#activity' },
          { id: 'accounts', label: 'Accounts', icon: Wallet, href: '#accounts' },
          { id: 'insights', label: 'Insights', icon: BarChart3, href: '#insights' },
          {
            id: 'more',
            label: 'More',
            icon: MoreHorizontal,
            expanded: moreOpen,
            controls: 'bottom-nav-more-sheet',
            onClick: () => setMoreOpen((open) => !open),
          },
        ]}
      />
      <Sheet
        id="bottom-nav-more-sheet"
        open={moreOpen}
        onOpenChange={setMoreOpen}
        title="More"
        size="sm"
      >
        <Stack gap="2">
          <Link href="#settings">Settings</Link>
          <Link href="#help">Help</Link>
        </Stack>
      </Sheet>
    </Stack>
  );
}

export const BottomNavWithMoreSheet: StoryObj = {
  name: 'BottomNav with More sheet',
  render: () => <BottomNavMoreShowcase />,
};
