import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Checkbox,
  ColorSwatchPicker,
  Combobox,
  Divider,
  FileDrop,
  Grid,
  MultiSelect,
  Radio,
  RadioGroup,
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
          'Accessible selection controls built on React Aria Components (`Select`, `Combobox`, `Checkbox`, `RadioGroup`, `Switch`, `Slider`) plus `MultiSelect`, `TagInput`, `ColorSwatchPicker`, and `FileDrop`.',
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
