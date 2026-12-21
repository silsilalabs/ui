import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Banknote, CreditCard, Landmark, Wallet } from 'lucide-react';
import { ChoiceCard, ChoiceCardGroup, ColorInput, ColorSwatchPicker, Stack } from '@silsilalabs/ui';

const meta: Meta = {
  title: 'Components/Choice Cards & Colour',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          '`ChoiceCardGroup` shows options as whole cards: one at a time by default (radio cards), or `selectionMode="multiple"` (checkbox cards). Use cards when each option needs a description, an icon or a price; use `RadioGroup` or `Checkbox` for short labels. Keep titles to a few words. `ColorInput` takes any colour as hex or from a picker; offer `ColorSwatchPicker` first when a preset palette is enough.',
      },
    },
  },
};

export default meta;

function SinglePlan() {
  const [plan, setPlan] = useState<string | null>('yearly');
  return (
    <ChoiceCardGroup label="Plan" value={plan} onChange={setPlan} hint="You can change it later">
      <ChoiceCard value="monthly" title="Monthly" description="Cancel any time" meta="AED 19" />
      <ChoiceCard value="yearly" title="Yearly" description="Two months free" meta="AED 190" />
      <ChoiceCard
        value="family"
        title="Family"
        description="Up to five people"
        meta="AED 290"
        disabled
      />
    </ChoiceCardGroup>
  );
}

export const RadioCards: StoryObj = {
  render: () => (
    <div style={{ maxInlineSize: '48rem' }}>
      <SinglePlan />
    </div>
  ),
};

function MultipleAccounts() {
  const [kinds, setKinds] = useState<string[]>(['card']);
  return (
    <ChoiceCardGroup
      selectionMode="multiple"
      label="Accounts to track"
      value={kinds}
      onChange={setKinds}
      minCardWidth="12rem"
    >
      <ChoiceCard value="bank" title="Bank" description="Current and savings" icon={Landmark} />
      <ChoiceCard value="card" title="Cards" description="Credit and debit" icon={CreditCard} />
      <ChoiceCard value="cash" title="Cash" description="Wallet spending" icon={Banknote} />
      <ChoiceCard value="other" title="Other" description="Gift cards, points" icon={Wallet} />
    </ChoiceCardGroup>
  );
}

export const CheckboxCards: StoryObj = {
  render: () => (
    <div style={{ maxInlineSize: '56rem' }}>
      <MultipleAccounts />
    </div>
  ),
};

function Colours() {
  const [swatch, setSwatch] = useState('#54245F');
  const [custom, setCustom] = useState('#0A7C59');
  return (
    <Stack gap="5" style={{ maxInlineSize: '24rem' }}>
      <ColorSwatchPicker
        label="Category colour"
        colors={[
          { value: '#54245F', label: 'Plum' },
          { value: '#0A7C59', label: 'Green' },
          { value: '#1F4E8C', label: 'Blue' },
        ]}
        value={swatch}
        onChange={setSwatch}
      />
      <ColorInput
        label="Custom colour"
        value={custom}
        onChange={setCustom}
        hint="Type a hex code or pick one"
      />
      <ColorInput label="Disabled" defaultValue="#999999" disabled />
    </Stack>
  );
}

export const ColourInput: StoryObj = {
  render: () => <Colours />,
};
