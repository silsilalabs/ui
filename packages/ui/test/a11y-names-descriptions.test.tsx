import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { Home, Wallet } from 'lucide-react';
import { describe, expect, it } from 'vitest';
import {
  Checkbox,
  ChoiceCard,
  ChoiceCardGroup,
  ColorSwatchPicker,
  Combobox,
  DatePicker,
  DateRangePicker,
  Dialog,
  MultiSelect,
  Radio,
  RadioGroup,
  Select,
  Sheet,
  Sidebar,
  TagInput,
  ThemeProvider,
} from '../src/index.js';

async function expectNoAxeViolations(container: Element) {
  const results = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } });
  expect(results.violations).toEqual([]);
}

const OPTIONS = [
  { value: 'food', label: 'Food' },
  { value: 'rent', label: 'Rent' },
];

describe('Sidebar collapse button', () => {
  function renderSidebar(collapsed: boolean, locale: 'en' | 'ar' = 'en') {
    return render(
      <ThemeProvider brand="sifr" locale={locale} target="scoped">
        <Sidebar
          collapsed={collapsed}
          onToggleCollapse={() => {}}
          groups={[
            {
              id: 'main',
              items: [
                { id: 'home', label: 'Home', icon: Home, href: '/' },
                { id: 'accounts', label: 'Accounts', icon: Wallet, href: '/accounts' },
              ],
            },
          ]}
        />
      </ThemeProvider>,
    );
  }

  it('is named Sidebar, not after the navigation, and says whether it is expanded', async () => {
    const { container, unmount } = renderSidebar(false);
    const button = screen.getByRole('button', { name: 'Sidebar' });
    const nav = screen.getByRole('navigation', { name: 'Main navigation' });
    expect(button).toHaveAttribute('aria-expanded', 'true');
    expect(button).toHaveAttribute('aria-controls', nav.id);
    await expectNoAxeViolations(container);
    unmount();
    renderSidebar(true);
    expect(screen.getByRole('button', { name: 'Sidebar' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  });

  it('has an Arabic name', () => {
    renderSidebar(false, 'ar');
    expect(screen.getByRole('button', { name: 'الشريط الجانبي' })).toBeInTheDocument();
  });
});

describe('Dialog and Sheet descriptions', () => {
  it('Dialog is described by its description', async () => {
    render(
      <Dialog
        open
        onOpenChange={() => {}}
        title="Delete account"
        description="This removes 12 entries."
      >
        <p>Body</p>
      </Dialog>,
    );
    const dialog = screen.getByRole('dialog', { name: 'Delete account' });
    expect(dialog).toHaveAccessibleDescription('This removes 12 entries.');
    await expectNoAxeViolations(document.body);
  });

  it('Dialog without a description has no aria-describedby', () => {
    render(
      <Dialog open onOpenChange={() => {}} title="Edit">
        <p>Body</p>
      </Dialog>,
    );
    expect(screen.getByRole('dialog')).not.toHaveAttribute('aria-describedby');
  });

  it('shows the description even with no title and no close button', () => {
    render(
      <Dialog open onOpenChange={() => {}} dismissable={false} description="Keep this window open.">
        <p>Body</p>
      </Dialog>,
    );
    expect(screen.getByText('Keep this window open.')).toBeInTheDocument();
  });

  it('Sheet is described by its description', () => {
    render(
      <Sheet open onOpenChange={() => {}} title="Filters" description="Pick what to show.">
        <p>Body</p>
      </Sheet>,
    );
    expect(screen.getByRole('dialog', { name: 'Filters' })).toHaveAccessibleDescription(
      'Pick what to show.',
    );
  });
});

describe('Field hints and errors are linked to the control', () => {
  it('Select', () => {
    const { unmount } = render(
      <Select label="Category" options={OPTIONS} hint="Used for reports" />,
    );
    expect(screen.getByRole('button', { name: /Category/ })).toHaveAccessibleDescription(
      'Used for reports',
    );
    unmount();
    render(<Select label="Category" options={OPTIONS} hint="Used for reports" error="Pick one" />);
    expect(screen.getByRole('button', { name: /Category/ })).toHaveAccessibleDescription(
      'Pick one',
    );
  });

  it('Combobox', () => {
    render(<Combobox label="Merchant" options={OPTIONS} hint="Start typing a name" />);
    expect(screen.getByRole('combobox', { name: 'Merchant' })).toHaveAccessibleDescription(
      'Start typing a name',
    );
  });

  it('DatePicker and DateRangePicker', () => {
    render(
      <>
        <DatePicker label="Due date" hint="When the bill is due" />
        <DateRangePicker label="Period" hint="Inclusive" />
      </>,
    );
    expect(screen.getByRole('group', { name: 'Due date' })).toHaveAccessibleDescription(
      'When the bill is due',
    );
    expect(screen.getByRole('group', { name: 'Period' })).toHaveAccessibleDescription('Inclusive');
  });

  it('RadioGroup', async () => {
    const { container } = render(
      <RadioGroup label="Repeat" hint="You can change this later">
        <Radio value="monthly" label="Monthly" />
        <Radio value="weekly" label="Weekly" />
      </RadioGroup>,
    );
    expect(screen.getByRole('radiogroup', { name: 'Repeat' })).toHaveAccessibleDescription(
      'You can change this later',
    );
    await expectNoAxeViolations(container);
  });

  it('ChoiceCardGroup', () => {
    render(
      <ChoiceCardGroup label="Plan" hint="Billed monthly">
        <ChoiceCard value="free" title="Free" />
        <ChoiceCard value="pro" title="Pro" />
      </ChoiceCardGroup>,
    );
    expect(screen.getByRole('radiogroup', { name: 'Plan' })).toHaveAccessibleDescription(
      'Billed monthly',
    );
  });

  it('Checkbox error', () => {
    render(<Checkbox label="I agree" error="Tick this to go on" aria-describedby="extra" />);
    const box = screen.getByRole('checkbox', { name: 'I agree' });
    const ids = box.getAttribute('aria-describedby')!.split(' ');
    expect(ids).toContain('extra');
    expect(document.getElementById(ids[1]!)).toHaveTextContent('Tick this to go on');
  });

  it('MultiSelect, TagInput and ColorSwatchPicker', () => {
    render(
      <>
        <MultiSelect
          label="Tags"
          options={OPTIONS}
          values={[]}
          onChange={() => {}}
          hint="Pick any"
        />
        <TagInput label="Labels" values={[]} onChange={() => {}} hint="Press Enter to add" />
        <ColorSwatchPicker
          label="Colour"
          colors={[{ value: '#112233', label: 'Navy' }]}
          value="#112233"
          onChange={() => {}}
          hint="Shown on the card"
        />
      </>,
    );
    expect(screen.getByRole('combobox', { name: 'Tags' })).toHaveAccessibleDescription('Pick any');
    expect(screen.getByRole('textbox', { name: 'Labels' })).toHaveAccessibleDescription(
      'Press Enter to add',
    );
    expect(screen.getByRole('radiogroup', { name: 'Colour' })).toHaveAccessibleDescription(
      'Shown on the card',
    );
  });
});
