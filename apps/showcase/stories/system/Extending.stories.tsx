import type { CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Gem, Pencil, Receipt, Trash2 } from 'lucide-react';
import {
  Amount,
  Badge,
  Button,
  Card,
  Divider,
  Grid,
  Heading,
  Icon,
  Inline,
  List,
  ListItem,
  Panel,
  PanelBody,
  PanelFooter,
  PanelHeading,
  Stack,
  Text,
  type CardProps,
  type ListItemProps,
} from '@silsilalabs/ui';

const meta: Meta = {
  title: 'System/Extending Components',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Apps extend `@silsilalabs/ui` without ever copying library source in three sanctioned ways: (1) **Theme** tokens (`--sifr-*`, `--zw-*`), (2) **Wrap** child components forwarding `className` and native props, and (3) **Slots** (`leading`, `trailing`, `actions`, `footer`).',
      },
    },
  },
};

export default meta;

/** Pattern 2 example: Sifr's TransactionRow built directly on ListItem. */
interface TransactionRowProps extends Omit<ListItemProps, 'title' | 'subtitle' | 'trailing'> {
  readonly merchant: string;
  readonly category: string;
  readonly date: string;
  readonly amountMinor: number;
  readonly kind: 'income' | 'expense' | 'transfer';
}

function TransactionRow({
  merchant,
  category,
  date,
  amountMinor,
  kind,
  className,
  ...rest
}: TransactionRowProps) {
  return (
    <ListItem
      className={className}
      title={merchant}
      subtitle={`${category} · ${date}`}
      leading={<Icon icon={Receipt} size="sm" />}
      trailing={
        <Amount
          value={amountMinor}
          currency="AED"
          tone={kind === 'transfer' ? 'neutral' : kind}
          size="sm"
        />
      }
      {...rest}
    />
  );
}

/** Pattern 2 example: Zewar's PieceCard built directly on Card. */
interface PieceCardProps extends Omit<CardProps, 'children'> {
  readonly title: string;
  readonly karat: string;
  readonly weightGrams: number;
  readonly valueMinor: number;
}

function PieceCard({ title, karat, weightGrams, valueMinor, className, ...rest }: PieceCardProps) {
  return (
    <Card className={className} {...rest}>
      <Stack gap="3">
        <Inline justify="between" align="center" gap="2">
          <Inline gap="2" align="center">
            <Icon icon={Gem} size="sm" />
            <Heading level={3} size="section">
              {title}
            </Heading>
          </Inline>
          <Badge tone="warning">{karat}</Badge>
        </Inline>
        <Inline justify="between" align="baseline" gap="2">
          <Text variant="label" tone="muted" tabular>
            {weightGrams.toFixed(1)} g
          </Text>
          <Amount value={valueMinor} currency="AED" size="md" />
        </Inline>
      </Stack>
    </Card>
  );
}

export const ThreeExtensionPatterns: StoryObj = {
  render: () => {
    const sifrDomainTokens = {
      '--sifr-income': 'var(--sl-success-fg)',
      '--sifr-expense': 'var(--sl-danger-fg)',
      '--sifr-transfer': 'var(--sl-info-fg)',
      '--zw-gold': 'var(--sl-highlight)',
    } as CSSProperties;

    return (
      <Stack gap="6" style={sifrDomainTokens}>
        <Stack gap="1">
          <Heading level={1} size="title">
            Extending the Library
          </Heading>
          <Text variant="label" tone="muted">
            Three supported patterns — zero forked components.
          </Text>
        </Stack>

        <Divider label="1. Theme: Domain tokens built on library roles" />
        <Inline gap="3" wrap>
          <Card padding="3">
            <Text variant="label" weight="semibold" style={{ color: 'var(--sifr-income)' }}>
              --sifr-income → var(--sl-success-fg)
            </Text>
          </Card>
          <Card padding="3">
            <Text variant="label" weight="semibold" style={{ color: 'var(--sifr-expense)' }}>
              --sifr-expense → var(--sl-danger-fg)
            </Text>
          </Card>
          <Card padding="3">
            <Text variant="label" weight="semibold" style={{ color: 'var(--sifr-transfer)' }}>
              --sifr-transfer → var(--sl-info-fg)
            </Text>
          </Card>
          <Card padding="3">
            <Inline gap="2" align="center">
              <span
                style={{
                  inlineSize: '0.875rem',
                  blockSize: '0.875rem',
                  borderRadius: 'var(--sl-radius-pill)',
                  backgroundColor: 'var(--zw-gold)',
                }}
              />
              <Text variant="label" weight="semibold">
                --zw-gold → var(--sl-highlight)
              </Text>
            </Inline>
          </Card>
        </Inline>

        <Divider label="2. Wrap: Domain components composed over library primitives" />
        <Grid columns="auto-fit" minItemWidth="18rem" gap="4">
          <Panel>
            <PanelHeading
              title="TransactionRow (wraps ListItem)"
              subtitle="Passes className and native props through untouched"
            />
            <List>
              <TransactionRow
                merchant="Crescent Market"
                category="Groceries"
                date="2026-04-12"
                amountMinor={18450}
                kind="expense"
                swipeActions={[
                  { id: 'edit', label: 'Edit', icon: Pencil, onAction: () => {} },
                  {
                    id: 'delete',
                    label: 'Delete',
                    icon: Trash2,
                    tone: 'danger',
                    onAction: () => {},
                  },
                ]}
              />
              <TransactionRow
                merchant="Monthly Payroll"
                category="Income"
                date="2026-04-01"
                amountMinor={1850000}
                kind="income"
              />
            </List>
          </Panel>

          <Stack gap="3">
            <PieceCard title="Heritage Bangle" karat="22K" weightGrams={24.6} valueMinor={892000} />
            <PieceCard title="Sovereign Coin" karat="24K" weightGrams={8.0} valueMinor={315000} />
          </Stack>
        </Grid>

        <Divider label="3. Slots: Named composition regions" />
        <Panel>
          <PanelHeading
            title="Panel with actions & footer slots"
            subtitle="Apps inject domain controls without touching component internals"
            actions={
              <Button variant="secondary" size="sm">
                Export CSV
              </Button>
            }
          />
          <PanelBody>
            <Text variant="body">
              `Panel` strictly enforces zero outer padding so `PanelHeading`, `PanelBody`,
              `PanelInset`, `PanelBleed`, and `PanelFooter` compose consistently across Sifr, Zewar,
              Khabar, and Sabr.
            </Text>
          </PanelBody>
          <PanelFooter>
            <Inline justify="end" gap="2">
              <Button variant="text" size="sm">
                Reset
              </Button>
              <Button variant="primary" size="sm">
                Apply
              </Button>
            </Inline>
          </PanelFooter>
        </Panel>
      </Stack>
    );
  },
};
