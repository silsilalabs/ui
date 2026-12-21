import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { useState } from 'react';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { describe, expect, it } from 'vitest';
import { Dialog, Select, Sheet, Text } from '../src/index.js';

const options = [
  { value: 'groceries', label: 'Groceries' },
  { value: 'dining', label: 'Dining' },
  { value: 'transport', label: 'Transport' },
];

function Harness({ kind }: { readonly kind: 'dialog' | 'sheet' }) {
  const [open, setOpen] = useState(true);
  const [category, setCategory] = useState<string | null>(null);
  const Overlay = kind === 'dialog' ? Dialog : Sheet;
  return (
    <>
      <Text>Chosen: {category ?? 'none'}</Text>
      <Overlay open={open} onOpenChange={setOpen} title="Edit transaction">
        <Select label="Category" options={options} value={category} onChange={setCategory} />
      </Overlay>
    </>
  );
}

describe.each(['dialog', 'sheet'] as const)('Select inside %s', (kind) => {
  it('opens an accessible option list, selects, and keeps the overlay open', async () => {
    const user = userEvent.setup();
    render(<Harness kind={kind} />);
    const dialog = await screen.findByRole('dialog', { name: 'Edit transaction' });

    await user.click(within(dialog).getByRole('button', { name: /Category/ }));
    const listbox = await screen.findByRole('listbox');
    // The list must not be hidden from assistive tech by the modal.
    expect(listbox.closest('[aria-hidden="true"]')).toBeNull();
    expect(within(listbox).getAllByRole('option')).toHaveLength(3);
    const results = await axe.run(listbox, { rules: { 'color-contrast': { enabled: false } } });
    expect(results.violations).toEqual([]);

    await user.click(within(listbox).getByRole('option', { name: 'Dining' }));
    await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument());
    expect(screen.getByRole('dialog', { name: 'Edit transaction' })).toBeInTheDocument();
    expect(screen.getByText('Chosen: dining')).toBeInTheDocument();
  });

  it('closes only the option list on Escape, not the overlay', async () => {
    const user = userEvent.setup();
    render(<Harness kind={kind} />);
    const dialog = await screen.findByRole('dialog', { name: 'Edit transaction' });
    await user.click(within(dialog).getByRole('button', { name: /Category/ }));
    await screen.findByRole('listbox');
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument());
    expect(screen.getByRole('dialog', { name: 'Edit transaction' })).toBeInTheDocument();
  });
});

describe('Select inside an app-owned native <dialog>', () => {
  it('portals the option list into the open dialog so it is not inert or hidden', async () => {
    const user = userEvent.setup();
    function NativeHarness() {
      const [value, setValue] = useState<string | null>(null);
      return (
        <dialog open aria-label="Quick add">
          <Select label="Category" options={options} value={value} onChange={setValue} />
          <p>Picked: {value ?? 'none'}</p>
        </dialog>
      );
    }
    render(<NativeHarness />);
    const dialog = screen.getByRole('dialog', { name: 'Quick add' });
    await user.click(within(dialog).getByRole('button', { name: /Category/ }));
    const listbox = await screen.findByRole('listbox');
    expect(dialog.contains(listbox)).toBe(true);
    expect(listbox.closest('[data-sl-portal-root]')).toHaveClass('sl-portal-root');
    await user.click(within(listbox).getByRole('option', { name: 'Transport' }));
    expect(within(dialog).getByText('Picked: transport')).toBeInTheDocument();
  });

  it('keeps portalling to the document body outside native dialogs', async () => {
    const user = userEvent.setup();
    render(<Select label="Category" options={options} />);
    await user.click(screen.getByRole('button', { name: /Category/ }));
    const listbox = await screen.findByRole('listbox');
    expect(listbox.closest('dialog')).toBeNull();
    expect(document.querySelector('[data-sl-portal-root]')).toBeNull();
  });
});

describe('popover stacking', () => {
  it('layers every portalled popover above modal dialogs and sheets', () => {
    // Works whether vitest runs from the repo root or from packages/ui.
    const uiRoot = existsSync('packages/ui') ? resolve('packages/ui') : resolve('.');
    const css = (file: string) => readFileSync(resolve(uiRoot, 'src/styles', file), 'utf8');
    const tokens = readFileSync(resolve(uiRoot, '../tokens/dist/tokens.css'), 'utf8');
    const z = (name: string) => Number(tokens.match(new RegExp(`--sl-z-${name}: (\\d+);`))?.[1]);
    expect(z('popover')).toBeGreaterThan(z('modal'));
    expect(z('popover')).toBeLessThan(z('toast'));
    for (const [file, selector] of [
      ['forms.css', '.sl-listbox-popover'],
      ['overlays.css', '.sl-popover'],
      ['overlays.css', '.sl-menu-popover'],
    ] as const) {
      const block = css(file).match(new RegExp(`\\${selector}\\s*\\{[^}]*\\}`))?.[0];
      expect(block, selector).toMatch(/z-index:\s*var\(--sl-z-popover\)/);
    }
  });
});
