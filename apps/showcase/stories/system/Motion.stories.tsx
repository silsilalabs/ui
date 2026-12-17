import { useState, type CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Play, RotateCcw } from 'lucide-react';
import {
  Accordion,
  Alert,
  Badge,
  Button,
  Card,
  Checkbox,
  Dialog,
  Grid,
  Heading,
  Inline,
  Popover,
  Sheet,
  Skeleton,
  Slider,
  Stack,
  Stat,
  Switch,
  Tabs,
  Text,
  ToastProvider,
  useTheme,
  useToast,
} from '@silsilalabs/ui';

const meta: Meta = {
  title: 'System/Motion',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Interactive gallery of every CSS transition and keyframe driven by `@silsilalabs/tokens` motion variables (`--sl-duration-fast/base/slow` and `--sl-ease-*`). Use the speed slider to inspect transitions in slow motion or toggle `Motion: Reduced` in the toolbar.',
      },
    },
  },
};

export default meta;

function MotionPlaygroundInner() {
  const { reducedMotion } = useTheme();
  const toast = useToast();
  const [speed, setSpeed] = useState(1);
  const [replayKey, setReplayKey] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [checked, setChecked] = useState(true);
  const [sw, setSw] = useState(true);

  const scaledMotionStyle = {
    '--sl-duration-fast': `${Math.round(120 / speed)}ms`,
    '--sl-duration-base': `${Math.round(200 / speed)}ms`,
    '--sl-duration-slow': `${Math.round(320 / speed)}ms`,
  } as CSSProperties;

  return (
    <div style={scaledMotionStyle}>
      <Stack gap="6">
        <Inline justify="between" align="center" gap="4" wrap>
          <Stack gap="1">
            <Heading level={1} size="title">
              Motion & Transitions
            </Heading>
            <Text variant="label" tone="muted">
              Speed multiplier: {speed.toFixed(2)}× · Reduced motion:{' '}
              {reducedMotion ? 'Active' : 'Off'}
            </Text>
          </Stack>
          <Button
            variant="secondary"
            leadingIcon={RotateCcw}
            onClick={() => setReplayKey((k) => k + 1)}
          >
            Replay entrance animations
          </Button>
        </Inline>

        {reducedMotion && (
          <Alert tone="info" title="Reduced motion is enabled">
            Durations collapse to near-instant and count-up/shimmer animations are bypassed.
          </Alert>
        )}

        <Card>
          <Slider
            label="Playback speed"
            minValue={0.25}
            maxValue={2}
            step={0.25}
            value={speed}
            onChange={setSpeed}
            formatValue={(v) => `${v.toFixed(2)}×`}
          />
        </Card>

        <Grid columns="auto-fit" minItemWidth="18rem" gap="4">
          <Card key={`enter-${replayKey}`} className="sl-page-enter">
            <Stack gap="2">
              <Badge tone="info">Page enter</Badge>
              <Heading level={3} size="section">
                Surface arrival
              </Heading>
              <Text variant="label" tone="muted">
                Preserves the crisp upward settle of Sifr&apos;s `wPageEnter` motion.
              </Text>
            </Stack>
          </Card>

          <Stat
            key={`stat-${replayKey}`}
            hero
            label="Stat count-up"
            numericValue={14820}
            animate
            helperText="Smoothly eases to target value when reduced motion is off"
          />

          <Card>
            <Stack gap="3">
              <Badge tone="neutral">Overlays & Toasts</Badge>
              <Inline gap="2" wrap>
                <Button size="sm" onClick={() => setDialogOpen(true)}>
                  Dialog
                </Button>
                <Button size="sm" variant="secondary" onClick={() => setSheetOpen(true)}>
                  Sheet
                </Button>
                <Popover
                  trigger={
                    <Button size="sm" variant="secondary">
                      Popover
                    </Button>
                  }
                >
                  <Text variant="label">Popover animates with `--sl-ease-enter`.</Text>
                </Popover>
                <Button
                  size="sm"
                  variant="primary"
                  leadingIcon={Play}
                  onClick={() => toast.saved()}
                >
                  Toast
                </Button>
              </Inline>
            </Stack>
          </Card>

          <Card>
            <Stack gap="3">
              <Badge tone="neutral">Micro-interactions</Badge>
              <Inline gap="4" wrap align="center">
                <Button variant="primary">Press me</Button>
                <Checkbox label="Checkbox" isSelected={checked} onChange={setChecked} />
                <Switch label="Switch" isSelected={sw} onChange={setSw} />
              </Inline>
            </Stack>
          </Card>

          <Card>
            <Stack gap="3">
              <Badge tone="neutral">Skeleton shimmer</Badge>
              <Skeleton width="70%" height="1.125rem" />
              <Skeleton lines={2} />
            </Stack>
          </Card>

          <Card>
            <Stack gap="3">
              <Badge tone="neutral">Tabs & Accordion</Badge>
              <Tabs
                items={[
                  { id: 't1', label: 'Overview', content: <Text variant="label">Tab 1 body</Text> },
                  { id: 't2', label: 'History', content: <Text variant="label">Tab 2 body</Text> },
                ]}
              />
              <Accordion
                items={[
                  {
                    id: 'm1',
                    title: 'Expandable section',
                    content: 'Chevron rotates smoothly using --sl-duration-base.',
                  },
                ]}
              />
            </Stack>
          </Card>
        </Grid>

        <Dialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          title="Animated dialog"
          description="Enters with --sl-duration-base and returns focus on close."
          footer={
            <Button variant="primary" onClick={() => setDialogOpen(false)}>
              Done
            </Button>
          }
        >
          <Text variant="body">
            Try adjusting the speed slider above to 0.25× to watch the transition.
          </Text>
        </Dialog>

        <Sheet
          open={sheetOpen}
          onOpenChange={setSheetOpen}
          title="Animated sheet"
          description="Slides up on phone (<640px) and in from the inline end on desktop."
        >
          <Text variant="body">RTL mirrors the slide direction automatically.</Text>
        </Sheet>
      </Stack>
    </div>
  );
}

export const MotionGallery: StoryObj = {
  render: () => (
    <ToastProvider>
      <MotionPlaygroundInner />
    </ToastProvider>
  ),
};
