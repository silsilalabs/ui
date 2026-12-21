import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { Home } from 'lucide-react';
import { describe, expect, it } from 'vitest';
import {
  Accordion,
  AppShell,
  EmptyState,
  ErrorState,
  LoginForm,
  Table,
  ThemeProvider,
} from '../src/index.js';

/**
 * Regression tests for issues found by the Playwright axe sweep across every
 * brand x theme x locale (apps/showcase/tests/a11y.spec.ts).
 */
function wrap(ui: React.ReactNode) {
  return render(
    <ThemeProvider brand="sabr" locale="en" target="scoped">
      {ui}
    </ThemeProvider>,
  );
}

describe('heading levels fit the page outline', () => {
  it('Accordion, EmptyState and ErrorState default to h3 and accept headingLevel', () => {
    wrap(
      <>
        <Accordion items={[{ id: 'a', title: 'Default', content: 'x' }]} />
        <Accordion headingLevel={2} items={[{ id: 'b', title: 'Level two', content: 'y' }]} />
        <EmptyState title="Empty default" />
        <EmptyState title="Empty level two" headingLevel={2} />
        <ErrorState title="Error default" />
        <ErrorState title="Error level four" headingLevel={4} />
      </>,
    );
    expect(screen.getByRole('heading', { name: 'Default' }).tagName).toBe('H3');
    expect(screen.getByRole('heading', { name: 'Level two' }).tagName).toBe('H2');
    expect(screen.getByRole('heading', { name: 'Empty default' }).tagName).toBe('H3');
    expect(screen.getByRole('heading', { name: 'Empty level two' }).tagName).toBe('H2');
    expect(screen.getByRole('heading', { name: 'Error default' }).tagName).toBe('H3');
    expect(screen.getByRole('heading', { name: 'Error level four' }).tagName).toBe('H4');
  });

  it('LoginForm title defaults to h2 and can be the page h1', () => {
    const { unmount } = wrap(<LoginForm title="Sign in" onSubmit={() => {}} />);
    expect(screen.getByRole('heading', { name: 'Sign in' }).tagName).toBe('H2');
    unmount();
    wrap(<LoginForm title="Sign in" headingLevel={1} onSubmit={() => {}} />);
    expect(screen.getByRole('heading', { name: 'Sign in' }).tagName).toBe('H1');
  });
});

describe('Table row-actions column header', () => {
  it('has a text name instead of an empty header cell', async () => {
    const { container } = wrap(
      <Table
        ariaLabel="Entries"
        columns={[{ id: 'name', header: 'Name', cell: (r: { id: string }) => r.id }]}
        rows={[{ id: 'one' }]}
        getRowId={(r) => r.id}
        rowActions={() => <button type="button">Edit</button>}
      />,
    );
    const headers = screen.getAllByRole('columnheader');
    const actions = headers[headers.length - 1]!;
    expect(actions).toHaveTextContent('More');
    expect(actions).not.toHaveAttribute('aria-label');
    const results = await axe.run(container, {
      rules: { 'color-contrast': { enabled: false } },
    });
    expect(results.violations.map((v) => v.id)).not.toContain('empty-table-header');
  });
});

describe('AppShell skip link', () => {
  it('is a bare anchor that is hidden until focused and targets main', () => {
    wrap(
      <AppShell
        brand={<span>Brand</span>}
        sidebarGroups={[
          {
            id: 'main',
            label: 'Main',
            items: [{ id: 'home', label: 'Home', icon: Home, active: true, onClick: () => {} }],
          },
        ]}
        topBar={{ title: 'Home' }}
      >
        content
      </AppShell>,
    );
    const link = screen.getByRole('link', { name: 'Skip to content' });
    expect(link).toHaveClass('sl-visually-hidden', 'sl-visually-hidden--focusable');
    expect(link.parentElement).toHaveClass('sl-shell');
    expect(link).toHaveAttribute('href', '#sl-main-content');
    expect(document.getElementById('sl-main-content')?.tagName).toBe('MAIN');
  });
});
