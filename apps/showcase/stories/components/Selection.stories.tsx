import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Button,
  Checkbox,
  ColorSwatchPicker,
  Combobox,
  Divider,
  FileDrop,
  FileInput,
  Grid,
  MultiSelect,
  PasswordField,
  Radio,
  RadioGroup,
  RangeSlider,
  Select,
  Slider,
  Stack,
  Switch,
  TagInput,
} from '@silsilalabs/ui';

const meta: Meta = {
  title: 'Components/Selection & Pickers',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Accessible selection controls built on React Aria Components (`Select`, `Combobox`, `Checkbox`, `RadioGroup`, `Switch`, `Slider`, `RangeSlider`) plus `MultiSelect`, `TagInput`, `ColorSwatchPicker`, `FileDrop` and the single-file `FileInput`. `Slider` takes `step` and `marks` (`true` for one per step, or values with labels). `PasswordField` accepts `renderToggle` for an app-provided show/hide control.',
      },
    },
  },
};

export default meta;

const CATEGORY_OPTIONS = [
  { value: 'groceries', label: 'Groceries', description: 'Supermarkets and fresh produce' },
  { value: 'utilities', label: 'Utilities', description: 'DEWA, internet, mobile' },
  { value: 'gold', label: '22k Gold', description: 'Jewellery & bullion' },
  { value: 'media', label: 'Media', description: 'Movies & series requests' },
  { value: 'health', label: 'Health', description: 'Clinic & pharmacy' },
];

const SWATCHES = [
  { value: '#54245F', label: 'Plum' },
  { value: '#294C80', label: 'Sapphire' },
  { value: '#7C2345', label: 'Claret' },
  { value: '#07564D', label: 'Teal' },
  { value: '#9A630C', label: 'Ochre' },
  { value: '#1B623D', label: 'Emerald' },
];

function SelectionShowcase() {
  const [selectVal, setSelectVal] = useState('groceries');
  const [comboVal, setComboVal] = useState<string | null>('utilities');
  const [multiVal, setMultiVal] = useState<string[]>(['groceries', 'gold']);
  const [tags, setTags] = useState<string[]>(['recurring', 'shared']);
  const [color, setColor] = useState('#54245F');
  const [threshold, setThreshold] = useState(75);
  const [files, setFiles] = useState<File[]>([]);

  return (
    <Stack gap="5" style={{ maxInlineSize: '46rem' }}>
      <Grid columns="auto-fit" minItemWidth="15rem" gap="4">
        <Select
          label="Category"
          options={CATEGORY_OPTIONS}
          value={selectVal}
          onChange={setSelectVal}
          hint="Keyboard + RTL popover"
        />
        <Combobox
          label="Searchable category"
          options={CATEGORY_OPTIONS}
          value={comboVal}
          onChange={setComboVal}
          hint="Type to filter options"
        />
      </Grid>

      <Grid columns="auto-fit" minItemWidth="15rem" gap="4">
        <MultiSelect
          label="Active filters"
          options={CATEGORY_OPTIONS}
          values={multiVal}
          onChange={setMultiVal}
        />
        <TagInput
          label="Tags"
          values={tags}
          onChange={setTags}
          suggestions={['recurring', 'shared', 'family', 'tax', 'gift']}
        />
      </Grid>

      <Divider />

      <Grid columns="auto-fit" minItemWidth="15rem" gap="5">
        <Stack gap="3">
          <Checkbox label="Include worn jewellery" defaultSelected />
          <Checkbox label="Partial selection (indeterminate)" isIndeterminate />
          <Switch
            label="Automatic bank SMS review"
            description="Keep parsed drafts in Inbox until approved."
            defaultSelected
          />
        </Stack>

        <RadioGroup label="Nisab basis" defaultValue="gold">
          <Radio value="gold" label="Gold (85 g)" description="Higher threshold" />
          <Radio value="silver" label="Silver (595 g)" description="Lower threshold" />
        </RadioGroup>
      </Grid>

      <Divider />

      <Slider
        label="Monthly budget warning"
        value={threshold}
        onChange={setThreshold}
        minValue={10}
        maxValue={100}
        formatValue={(v) => `${v}%`}
      />

      <ColorSwatchPicker
        label="Category swatch"
        colors={SWATCHES}
        value={color}
        onChange={setColor}
        allowCustom
      />

      <FileDrop
        label="Attachments"
        accept="image/*,.csv,.pdf"
        multiple
        maxSizeBytes={5 * 1024 * 1024}
        files={files}
        onFiles={(next) => setFiles((prev) => [...prev, ...next])}
        onRemoveFile={(idx) => setFiles((prev) => prev.filter((_, i) => i !== idx))}
      />
    </Stack>
  );
}

export const AllSelectionControls: StoryObj = {
  render: () => <SelectionShowcase />,
};

function SliderAndFileShowcase() {
  const [step, setStep] = useState(3);
  const [range, setRange] = useState<[number, number]>([200, 800]);
  const [receipt, setReceipt] = useState<File | null>(null);
  const [visible, setVisible] = useState(false);

  return (
    <Stack gap="5" style={{ maxInlineSize: '36rem' }}>
      <Slider
        label="Reminder lead time (hours)"
        minValue={0}
        maxValue={6}
        step={1}
        value={step}
        onChange={setStep}
        marks
      />
      <Slider
        label="Savings rate"
        minValue={0}
        maxValue={50}
        step={5}
        defaultValue={20}
        marks={[
          { value: 0, label: '0%' },
          { value: 25, label: '25%' },
          { value: 50, label: '50%' },
        ]}
        formatValue={(v) => `${v}%`}
      />
      <RangeSlider
        label="Amount between"
        minValue={0}
        maxValue={1000}
        step={50}
        value={range}
        onChange={setRange}
        thumbLabels={['Minimum amount', 'Maximum amount']}
        formatValue={([lo, hi]) => `AED ${lo} – ${hi}`}
      />
      <FileInput
        label="Receipt"
        hint="One image or PDF, up to 5 MB"
        accept="image/*,.pdf"
        maxSizeBytes={5 * 1024 * 1024}
        value={receipt}
        onChange={setReceipt}
      />
      <PasswordField
        label="Password with app toggle"
        defaultValue="correct horse"
        visible={visible}
        onVisibleChange={setVisible}
        renderToggle={({ visible: shown, toggle, label }) => (
          <Button variant="ghost" size="sm" aria-pressed={shown} onClick={toggle}>
            {label}
          </Button>
        )}
      />
    </Stack>
  );
}

export const SlidersAndFileInput: StoryObj = {
  render: () => <SliderAndFileShowcase />,
};
