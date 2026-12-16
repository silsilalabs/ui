import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Divider, Heading, Inline, Stack, Text, useMessages } from '@silsilalabs/ui';

const meta: Meta = {
  title: 'Foundations/Messages',
  tags: ['autodocs'],
};

export default meta;

function MessagesPreview() {
  const { t, locale, dir, keys } = useMessages();
  const [count, setCount] = useState(2);

  return (
    <Stack gap="4">
      <Heading level={2} size="title">
        {t('auth.signInTitle')}
      </Heading>
      <Text variant="label" tone="muted">
        Locale: {locale} ({dir.toUpperCase()}) · {keys().length} built-in keys
      </Text>

      <Inline gap="3">
        <label htmlFor="sl-plural-demo">
          <Text as="span" variant="label">
            Plural count: {count}
          </Text>
        </label>
        <input
          id="sl-plural-demo"
          type="range"
          min={0}
          max={100}
          value={count}
          onChange={(e) => setCount(Number(e.target.value))}
        />
      </Inline>

      <Stack gap="2">
        <Text variant="body">{t('filter.activeCount', { count })}</Text>
        <Text variant="body">{t('table.selectedCount', { count })}</Text>
        <Text variant="body">{t('validation.tooShort', { min: Math.max(1, count) })}</Text>
        <Text variant="body" tone="danger">
          {t('error.network.offline')}
        </Text>
        <Text variant="body" tone="muted">
          {t('confirm.signOut.body')}
        </Text>
      </Stack>

      <Divider label="Catalogue preview" />

      <Stack gap="1">
        {keys()
          .slice(0, 14)
          .map((key) => (
            <Inline key={key} justify="between" gap="4">
              <Text as="code" variant="caption" mono tone="muted">
                {key}
              </Text>
              <Text variant="label">
                {t(key, { count, min: 3, max: 20, email: 'demo@example.com', page: 1, total: 5 })}
              </Text>
            </Inline>
          ))}
      </Stack>
    </Stack>
  );
}

export const InteractiveCatalogue: StoryObj = {
  render: () => <MessagesPreview />,
};
