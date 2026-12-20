import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { AlertTriangle, CheckCircle2, Info, Plus, Sparkles } from 'lucide-react';
import {
  Avatar,
  Badge,
  Button,
  Card,
  Chip,
  Divider,
  EmptyState,
  ErrorState,
  Grid,
  Heading,
  Inline,
  Panel,
  PanelBleed,
  PanelBody,
  PanelFooter,
  PanelHeading,
  PanelInset,
  Skeleton,
  Spinner,
  Stack,
  Tag,
  Text,
} from '@silsilalabs/ui';

const meta: Meta = {
  title: 'Components/Containers, Display & States',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          '**Panel contract:** `Panel` has zero padding; direct children are `PanelHeading`, `PanelBody`, `PanelInset`, `PanelFooter`, or `PanelBleed`. **Extending example:** Build app-specific components like `PieceCard` by wrapping `Card` without copying library CSS.',
      },
    },
  },
};

export default meta;

function PieceCardExample({
  name,
  purity,
  weightGrams,
  valueAed,
}: {
  readonly name: string;
  readonly purity: string;
  readonly weightGrams: number;
  readonly valueAed: string;
}) {
  return (
    <Card variant="raised" interactive>
      <Inline justify="between" gap="3">
        <Stack gap="1">
          <Inline gap="2">
            <Text variant="body" weight="semibold">
              {name}
            </Text>
            <Badge tone="primary">{purity}</Badge>
          </Inline>
          <Text variant="caption" tone="muted" tabular>
            {weightGrams.toFixed(1)} g
          </Text>
        </Stack>
        <Text variant="body" weight="bold" tabular>
          {valueAed}
        </Text>
      </Inline>
    </Card>
  );
}

function ChipsRow() {
  const [selected, setSelected] = useState<'all' | 'income' | 'expense'>('all');
  const [tags, setTags] = useState(['22k Gold', 'Verified', 'Dubai']);
  return (
    <Stack gap="3">
      <Inline gap="2">
        <Chip selected={selected === 'all'} onPress={() => setSelected('all')}>
          All
        </Chip>
        <Chip selected={selected === 'income'} onPress={() => setSelected('income')}>
          Income
        </Chip>
        <Chip selected={selected === 'expense'} onPress={() => setSelected('expense')}>
          Expense
        </Chip>
      </Inline>
      <Inline gap="2">
        {tags.map((item) => (
          <Tag
            key={item}
            tone="primary"
            onRemove={() => setTags((t) => t.filter((x) => x !== item))}
          >
            {item}
          </Tag>
        ))}
      </Inline>
    </Stack>
  );
}

export const PanelsBadgesAndStates: StoryObj = {
  render: () => (
    <Stack gap="6" style={{ maxInlineSize: '52rem' }}>
      <Panel>
        <PanelHeading
          title="Panel container contract"
          subtitle="Zero-padding frame with structured heading, body, inset, bleed, and footer."
          actions={
            <Button variant="primary" size="sm" leadingIcon={Plus}>
              Add item
            </Button>
          }
        />
        <PanelBody>
          <Stack gap="3">
            <Heading level={3} size="body">
              Wrapping Card (Zewar PieceCard example)
            </Heading>
            <Grid columns="2" gap="3">
              <PieceCardExample
                name="Gold Sovereign Coin"
                purity="22k"
                weightGrams={8.0}
                valueAed="AED 3,120.00"
              />
              <PieceCardExample
                name="Bridal Bangles (Pair)"
                purity="21k"
                weightGrams={24.5}
                valueAed="AED 9,140.00"
              />
            </Grid>
          </Stack>
        </PanelBody>
        <PanelInset>
          <Inline justify="between">
            <Text variant="label" weight="medium">
              PanelInset highlights secondary context on a sunken surface.
            </Text>
            <Badge tone="info" icon={Info}>
              Synced
            </Badge>
          </Inline>
        </PanelInset>
        <PanelBleed>
          <Divider />
        </PanelBleed>
        <PanelFooter>
          <Button variant="ghost">Export</Button>
          <Button variant="secondary">Review</Button>
        </PanelFooter>
      </Panel>

      <Stack gap="3">
        <Heading level={2} size="section">
          Badges, Chips, Tags & Avatars
        </Heading>
        <Inline gap="2">
          <Badge tone="neutral">Neutral</Badge>
          <Badge tone="primary" icon={Sparkles}>
            Primary
          </Badge>
          <Badge tone="success" icon={CheckCircle2}>
            Confirmed
          </Badge>
          <Badge tone="warning" icon={AlertTriangle}>
            Estimated
          </Badge>
          <Badge tone="danger" variant="solid">
            Overdue
          </Badge>
          <Badge tone="info" variant="outline">
            Transfer
          </Badge>
        </Inline>
        <ChipsRow />
        <Inline gap="3">
          <Avatar name="Amira Al Hashimi" size="xs" />
          <Avatar name="Zaid Rahman" size="sm" tone="primary" />
          <Avatar name="Lina Mansour" size="md" />
          <Avatar name="Tariq" size="lg" tone="primary" />
        </Inline>
      </Stack>

      <Grid columns="2" gap="4">
        <Card>
          <Stack gap="3">
            <Inline justify="between">
              <Heading level={3} size="section">
                Skeleton & Spinner
              </Heading>
              <Spinner size="sm" tone="primary" />
            </Inline>
            <Inline gap="3">
              <Skeleton variant="circle" />
              <Skeleton lines={2} />
            </Inline>
            <Skeleton variant="rect" height={56} />
          </Stack>
        </Card>

        <Panel>
          <EmptyState
            variant="no-filter-matches"
            action={<Button variant="secondary">Clear filters</Button>}
          />
        </Panel>
      </Grid>

      <Panel>
        <ErrorState variant="offline" onRetry={() => {}} />
      </Panel>
    </Stack>
  ),
};
