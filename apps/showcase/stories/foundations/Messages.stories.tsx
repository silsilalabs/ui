import { useMemo, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import {
  Card,
  Chip,
  createMessages,
  Divider,
  Heading,
  Inline,
  MessagesProvider,
  Panel,
  PanelBleed,
  PanelHeading,
  SearchField,
  Slider,
  Stack,
  Table,
  Text,
  useMessages,
  useTheme,
} from '@silsilalabs/ui';

const meta: Meta = {
  title: 'System/Messages',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Complete `@silsilalabs/messages` catalogue browsable side-by-side in English and Arabic with live `{app}` / `{appFull}` brand substitution and `Intl.PluralRules` testing across all 6 Arabic plural forms (`0, 1, 2, 5, 11, 100`).',
      },
    },
  },
};

export default meta;

const BRAND_NAMES: Record<
  string,
  { app: string; appFull: string; appAr: string; appFullAr: string }
> = {
  sifr: {
    app: 'Sifr',
    appFull: 'Sifr Budget Tracker',
    appAr: 'صفر',
    appFullAr: 'صفر لتتبع الميزانية',
  },
  zewar: {
    app: 'Zewar',
    appFull: 'Zewar Jewellery Portfolio',
    appAr: 'زيور',
    appFullAr: 'محفظة زيور للمجوهرات',
  },
  khabar: {
    app: 'Khabar',
    appFull: 'Khabar Media Portal',
    appAr: 'خبر',
    appFullAr: 'بوابة خبر للوسائط',
  },
  sabr: {
    app: 'Sabr',
    appFull: 'Sabr Health Tracker',
    appAr: 'صبر',
    appFullAr: 'صبر لمتابعة الصحة',
  },
  neutral: {
    app: 'Silsila',
    appFull: 'Silsila Labs',
    appAr: 'سلسلة',
    appFullAr: 'مختبرات سلسلة',
  },
};

function MessagesBrowser() {
  const { brand } = useTheme();
  const [query, setQuery] = useState('');
  const [count, setCount] = useState(2);

  const brandMeta = BRAND_NAMES[brand] ?? BRAND_NAMES['neutral']!;
  const enMessages = useMemo(() => createMessages({ locale: 'en', ...brandMeta }), [brandMeta]);
  const arMessages = useMemo(() => createMessages({ locale: 'ar', ...brandMeta }), [brandMeta]);

  const sampleParams = {
    count,
    min: Math.max(1, count),
    max: Math.max(10, count),
    email: 'demo@example.com',
    page: 1,
    total: 5,
    item: 'Groceries',
    quarter: 2,
  };

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return enMessages
      .keys()
      .map((key) => ({
        key,
        en: enMessages.t(key, sampleParams),
        ar: arMessages.t(key, sampleParams),
      }))
      .filter(
        (row) =>
          !q ||
          row.key.toLowerCase().includes(q) ||
          row.en.toLowerCase().includes(q) ||
          row.ar.includes(q),
      );
  }, [enMessages, arMessages, query, count]);

  return (
    <Stack gap="5">
      <Stack gap="1">
        <Heading level={1} size="title">
          Shared Messages Catalogue
        </Heading>
        <Text variant="label" tone="muted">
          {enMessages.keys().length} keys · 1:1 English & Arabic parity · Zero inline component copy
        </Text>
      </Stack>

      <Card>
        <Stack gap="4">
          <Inline gap="4" wrap align="end">
            <div style={{ flex: '1 1 16rem' }}>
              <SearchField
                label="Filter keys or translations"
                value={query}
                onChange={setQuery}
                placeholder="Search e.g. validation, auth, confirm…"
              />
            </div>
            <div style={{ flex: '1 1 16rem' }}>
              <Slider
                label="Plural & count parameter"
                minValue={0}
                maxValue={100}
                step={1}
                value={count}
                onChange={setCount}
              />
            </div>
          </Inline>
          <Inline gap="2" wrap>
            {[0, 1, 2, 5, 15, 100].map((preset) => (
              <Chip key={preset} selected={count === preset} onPress={() => setCount(preset)}>
                count = {preset}
              </Chip>
            ))}
          </Inline>
        </Stack>
      </Card>

      <Divider label={`Showing ${rows.length} of ${enMessages.keys().length} keys`} />

      <Panel>
        <PanelHeading title="English & Arabic Translations" />
        <PanelBleed>
          <Table
            ariaLabel="Shared messages catalogue"
            rows={rows}
            getRowId={(r) => r.key}
            columns={[
              {
                id: 'key',
                header: 'Key',
                primary: true,
                cell: (r) => (
                  <Text as="code" variant="caption" mono tone="muted">
                    {r.key}
                  </Text>
                ),
              },
              {
                id: 'en',
                header: 'English (LTR)',
                cell: (r) => <span dir="ltr">{r.en}</span>,
              },
              {
                id: 'ar',
                header: 'العربية (RTL)',
                cell: (r) => <span dir="rtl">{r.ar}</span>,
              },
            ]}
          />
        </PanelBleed>
      </Panel>
    </Stack>
  );
}

export const CatalogueBrowser: StoryObj = {
  render: () => <MessagesBrowser />,
};

function MessageSample() {
  const { t, locale, dir } = useMessages();
  return (
    <Stack gap="1" dir={dir}>
      <Text variant="label" weight="semibold">
        {locale === 'ar' ? 'العربية' : 'English'}
      </Text>
      <Text>{t('auth.signInTitle')}</Text>
      <Text tone="muted">{t('error.network.offline')}</Text>
    </Stack>
  );
}

export const ScopedMessagesProvider: StoryObj = {
  name: 'MessagesProvider (scoped locale and overrides)',
  render: () => (
    <Stack gap="4">
      <Text variant="caption" tone="muted">
        MessagesProvider scopes copy without changing the theme: a different locale, app names, or
        per-key overrides for one subtree.
      </Text>
      <Inline gap="6" align="start">
        <MessagesProvider locale="en" app="Zewar">
          <MessageSample />
        </MessagesProvider>
        <MessagesProvider locale="ar" app="زيور">
          <MessageSample />
        </MessagesProvider>
        <MessagesProvider
          locale="en"
          app="Sabr"
          overrides={{
            en: { 'error.network.offline': 'No signal. Your doses are saved on this phone.' },
          }}
        >
          <MessageSample />
        </MessagesProvider>
      </Inline>
    </Stack>
  ),
};
