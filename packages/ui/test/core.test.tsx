import { useState } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import axe from 'axe-core';
import { Plus, Settings, Trash2 } from 'lucide-react';
import { describe, expect, it, vi } from 'vitest';
import {
  Avatar,
  Badge,
  Button,
  ButtonGroup,
  Card,
  Checkbox,
  Chip,
  ColorSwatchPicker,
  Combobox,
  EmptyState,
  ErrorState,
  Fab,
  FileDrop,
  Form,
  IconButton,
  MoneyField,
  MultiSelect,
  NumberField,
  Panel,
  PanelBleed,
  PanelBody,
  PanelFooter,
  PanelHeading,
  PanelInset,
  PasswordField,
  Radio,
  RadioGroup,
  SearchField,
  Select,
  Skeleton,
  Slider,
  Spinner,
  Switch,
  Tag,
  TagInput,
  TextArea,
  TextField,
  ThemeProvider,
  createMessages,
  parseToMinorUnits,
  rules,
  validateFields,
} from '../src/index.js';

async function expectNoAxeViolations(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: { 'color-contrast': { enabled: false } },
  });
  expect(results.violations).toEqual([]);
}

describe('validation helper', () => {
  it('maps rules to localized English and Arabic messages', () => {
    const enMsgs = createMessages({ locale: 'en' });
    const arMsgs = createMessages({ locale: 'ar' });

    const schema = {
      email: [rules.required(), rules.email()],
      password: [rules.required(), rules.minLength(8)],
      confirm: [rules.matches('secret123')],
      amount: [rules.amount(), rules.range(1, 500)],
    };

    const enErrors = validateFields(
      { email: 'bad', password: 'abc', confirm: 'other', amount: 900 },
      schema,
      enMsgs,
    );
    expect(enErrors.email).toBe('Enter a valid email address.');
    expect(enErrors.password).toBe('Enter at least 8 characters.');
    expect(enErrors.confirm).toBe('Passwords do not match.');
    expect(enErrors.amount).toBe('Enter a value between 1 and 500.');

    const arErrors = validateFields(
      { email: '', password: 'abc', confirm: 'other', amount: 900 },
      schema,
      arMsgs,
    );
    expect(arErrors.email).toBe('هذا الحقل مطلوب.');
    expect(arErrors.password).toBe('أدخل 8 أحرف على الأقل.');
    expect(arErrors.confirm).toBe('كلمتا المرور غير متطابقتين.');
  });
});

describe('Actions: Button, IconButton, ButtonGroup, Fab', () => {
  it('handles click, disabled, loading, and axe accessibility', async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();

    const { container } = render(
      <ThemeProvider brand="sifr" target="scoped">
        <ButtonGroup>
          <Button variant="primary" leadingIcon={Plus} onClick={onClick}>
            Add entry
          </Button>
          <Button variant="danger" loading>
            Deleting
          </Button>
          <IconButton icon={Settings} label="Open settings" onClick={onClick} />
          <Fab icon={Plus} label="New" fixed={false} onClick={onClick} />
        </ButtonGroup>
      </ThemeProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'Add entry' }));
    await user.click(screen.getByRole('button', { name: 'Open settings' }));
    await user.click(screen.getByRole('button', { name: 'New' }));
    expect(onClick).toHaveBeenCalledTimes(3);

    const loadingBtn = screen.getByRole('button', { name: 'Deleting' });
    expect(loadingBtn).toBeDisabled();
    expect(loadingBtn).toHaveAttribute('aria-busy', 'true');

    await expectNoAxeViolations(container);
  });
});

describe('MoneyField & PasswordField & TextField & TextArea', () => {
  it('parses decimal and Arabic-Indic amounts into exact minor units (fils)', () => {
    expect(parseToMinorUnits('125.50')).toBe(12550);
    expect(parseToMinorUnits('١٢٥٫٥٠')).toBe(12550);
    expect(parseToMinorUnits('0.01')).toBe(1);
    expect(parseToMinorUnits('')).toBeNull();
  });

  it('toggles PasswordField visibility using localized labels and handles MoneyField edits', async () => {
    const user = userEvent.setup();

    function Wrapper() {
      const [minor, setMinor] = useState<number | null>(1500);
      return (
        <ThemeProvider brand="zewar" locale="en" target="scoped">
          <Form>
            <TextField label="Piece name" required placeholder="22k chain" />
            <MoneyField label="Price paid" currency="AED" value={minor} onChange={setMinor} />
            <PasswordField label="Passphrase" defaultValue="topsecret" />
            <TextArea label="Notes" maxLength={100} showCount value="Gift" onChange={() => {}} />
            <span data-testid="minor-out">{String(minor)}</span>
          </Form>
        </ThemeProvider>
      );
    }

    const { container } = render(<Wrapper />);
    const moneyInput = screen.getByLabelText('Price paid') as HTMLInputElement;
    expect(moneyInput.value).toBe('15.00');

    await user.clear(moneyInput);
    await user.type(moneyInput, '42.75');
    expect(screen.getByTestId('minor-out')).toHaveTextContent('4275');

    const toggle = screen.getByRole('button', { name: 'Show password' });
    const pw = screen.getByLabelText('Passphrase') as HTMLInputElement;
    expect(pw.type).toBe('password');
    await user.click(toggle);
    expect(pw.type).toBe('text');
    expect(screen.getByRole('button', { name: 'Hide password' })).toBeInTheDocument();

    await expectNoAxeViolations(container);
  });
});

describe('Selection & Complex Inputs', () => {
  const options = [
    { value: 'food', label: 'Groceries', description: 'Supermarkets & markets' },
    { value: 'fuel', label: 'Fuel' },
    { value: 'rent', label: 'Rent' },
  ];

  it('supports MultiSelect, TagInput, Checkbox, RadioGroup, Switch, Slider, ColorSwatchPicker, FileDrop, Select, Combobox, NumberField, and SearchField', async () => {
    const user = userEvent.setup();

    function ControlsHarness() {
      const [selected, setSelected] = useState<string[]>(['food']);
      const [tags, setTags] = useState<string[]>(['monthly']);
      const [swatch, setSwatch] = useState('#54245F');
      const [files, setFiles] = useState<File[]>([]);

      return (
        <ThemeProvider brand="sifr" locale="en" target="scoped">
          <Form>
            <SearchField label="Search entries" />
            <NumberField label="Quantity" defaultValue={2} minValue={0} maxValue={10} />
            <Select label="Category" options={options} defaultValue="food" />
            <Combobox label="Merchant" options={options} />
            <MultiSelect
              label="Filters"
              options={options}
              values={selected}
              onChange={setSelected}
            />
            <TagInput
              label="Tags"
              values={tags}
              onChange={setTags}
              suggestions={['monthly', 'shared', 'urgent']}
            />
            <Checkbox label="Include in budget" defaultSelected />
            <RadioGroup label="Nisab standard" defaultValue="gold">
              <Radio value="gold" label="Gold (85 g)" />
              <Radio value="silver" label="Silver (595 g)" />
            </RadioGroup>
            <Switch label="Auto-capture SMS" defaultSelected />
            <Slider label="Alert threshold" defaultValue={80} minValue={0} maxValue={100} />
            <ColorSwatchPicker
              label="Accent colour"
              value={swatch}
              onChange={setSwatch}
              colors={[
                { value: '#54245F', label: 'Plum' },
                { value: '#07564D', label: 'Teal' },
              ]}
            />
            <FileDrop
              label="Receipts"
              maxSizeBytes={1024}
              files={files}
              onFiles={setFiles}
              onRemoveFile={(idx) => setFiles((prev) => prev.filter((_, i) => i !== idx))}
            />
          </Form>
        </ThemeProvider>
      );
    }

    const { container } = render(<ControlsHarness />);

    // TagInput: add tag with Enter
    const tagInput = screen.getByLabelText('Tags');
    await user.type(tagInput, 'travel{Enter}');
    expect(screen.getByText('travel')).toBeInTheDocument();

    // MultiSelect: remove selected chip
    await user.click(screen.getByRole('button', { name: 'Remove Groceries' }));
    expect(screen.queryByRole('button', { name: 'Remove Groceries' })).not.toBeInTheDocument();

    // ColorSwatchPicker
    await user.click(screen.getByRole('radio', { name: 'Teal' }));
    expect(screen.getByRole('radio', { name: 'Teal' })).toHaveAttribute('aria-checked', 'true');

    // FileDrop max-size validation uses @silsilalabs/messages
    const fileInput = screen.getByLabelText('Receipts') as HTMLInputElement;
    const bigFile = new File([new Uint8Array(2048)], 'big.png', { type: 'image/png' });
    fireEvent.change(fileInput, { target: { files: [bigFile] } });
    expect(screen.getByRole('alert')).toHaveTextContent('File exceeds the maximum allowed size.');

    await expectNoAxeViolations(container);
  });
});

describe('Display, Containers & States', () => {
  it('renders Panel family, Card, Badge, Chip, Tag, Avatar, Skeleton, Spinner, EmptyState, and ErrorState with localized defaults', async () => {
    const onRetry = vi.fn();
    const user = userEvent.setup();

    const { container } = render(
      <ThemeProvider brand="khabar" locale="ar" target="scoped">
        <Panel>
          <PanelHeading
            title="Summary"
            subtitle="Latest status"
            actions={<Badge tone="success">Online</Badge>}
          />
          <PanelBody>
            <Card variant="raised">
              <Avatar name="Nadia Al Mansoor" />
              <Chip selected onPress={() => {}}>
                Movies
              </Chip>
              <Tag tone="info" leadingIcon={Trash2}>
                Archive
              </Tag>
              <Skeleton lines={2} />
              <Spinner />
            </Card>
          </PanelBody>
          <PanelInset>
            <EmptyState variant="no-results" />
          </PanelInset>
          <PanelBleed>
            <ErrorState variant="offline" onRetry={onRetry} />
          </PanelBleed>
          <PanelFooter>
            <Button variant="primary">Done</Button>
          </PanelFooter>
        </Panel>
      </ThemeProvider>,
    );

    expect(screen.getByText('NM')).toBeInTheDocument();
    expect(screen.getByText('لا توجد نتائج')).toBeInTheDocument();
    expect(screen.getByText('أنت غير متصل بالإنترنت')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'إعادة المحاولة' }));
    expect(onRetry).toHaveBeenCalledTimes(1);

    await expectNoAxeViolations(container);
  });
});
