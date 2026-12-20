import { useState, type FormEvent } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Button,
  Form,
  MoneyField,
  NumberField,
  Panel,
  PanelBody,
  PanelFooter,
  PanelHeading,
  PasswordField,
  SearchField,
  Stack,
  Text,
  TextArea,
  TextField,
  rules,
  useMessages,
  validateFields,
} from '@silsilalabs/ui';

const meta: Meta = {
  title: 'Components/Inputs & Validation',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          '**Message keys used:** `validation.required`, `validation.invalidEmail`, `validation.tooShort`, `validation.outOfRange`, `action.showPassword`, `action.hidePassword`, `input.searchPlaceholder`, `input.clear`, `a11y.required`, `a11y.optional`.',
      },
    },
  },
};

export default meta;

function ValidatedFormDemo() {
  const messages = useMessages();
  const [email, setEmail] = useState('');
  const [amountFils, setAmountFils] = useState<number | null>(12550);
  const [quantity, setQuantity] = useState(2);
  const [password, setPassword] = useState('');
  const [notes, setNotes] = useState('');
  const [search, setSearch] = useState('');
  const [errors, setErrors] = useState<Record<string, string | undefined>>({});
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const nextErrors = validateFields(
      { email, amount: amountFils, password },
      {
        email: [rules.required(), rules.email()],
        amount: [rules.required(), rules.min(100)],
        password: [rules.required(), rules.minLength(8)],
      },
      messages,
    );
    setErrors(nextErrors);
    setSubmitted(Object.keys(nextErrors).length === 0);
  }

  return (
    <Panel style={{ maxInlineSize: '36rem' }}>
      <PanelHeading
        title="Validated form"
        subtitle="Submit empty or switch to Arabic (RTL) in the toolbar to test localized validation."
      />
      <Form onSubmit={handleSubmit}>
        <PanelBody>
          <Stack gap="4">
            <SearchField label="Quick search" value={search} onChange={setSearch} />
            <TextField
              label="Email"
              type="email"
              required
              placeholder={messages.t('auth.emailPlaceholder')}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors['email']}
            />
            <MoneyField
              label="Amount (stored in whole fils)"
              currency="AED"
              required
              value={amountFils}
              onChange={setAmountFils}
              hint={`Stored minor units: ${amountFils ?? 'null'}`}
              error={errors['amount']}
            />
            <NumberField
              label="Installments"
              value={quantity}
              onChange={setQuantity}
              minValue={1}
              maxValue={24}
            />
            <PasswordField
              label="Passphrase"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              hint="Minimum 8 characters"
              error={errors['password']}
            />
            <TextArea
              label="Notes"
              optional
              maxLength={140}
              showCount
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
            {submitted && (
              <Text variant="label" tone="success" weight="semibold">
                {messages.t('status.saved')}
              </Text>
            )}
          </Stack>
        </PanelBody>
        <PanelFooter>
          <Button
            variant="ghost"
            onClick={() => {
              setErrors({});
              setSubmitted(false);
            }}
          >
            {messages.t('action.cancel')}
          </Button>
          <Button type="submit" variant="primary">
            {messages.t('action.save')}
          </Button>
        </PanelFooter>
      </Form>
    </Panel>
  );
}

export const InteractiveValidatedForm: StoryObj = {
  render: () => <ValidatedFormDemo />,
};
