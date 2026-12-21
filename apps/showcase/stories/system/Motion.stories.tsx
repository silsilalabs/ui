import { useState, type CSSProperties } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Bell, CheckCircle2, Play, RotateCcw, Sparkles, Zap } from 'lucide-react';
import {
  Accordion,
  Alert,
  Badge,
  Button,
  Card,
  Checkbox,
  Chip,
  Dialog,
  Divider,
  Grid,
  Heading,
  Icon,
  Inline,
  Popover,
  ProgressBar,
  ProgressRing,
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
          'Interactive gallery of the `@silsilalabs/ui` motion system (`motion.css` + component transitions), driven strictly by `--sl-duration-*` and `--sl-ease-*` tokens. Includes entrance presets, RTL-aware slides, staggered choreography, attention/feedback animations, hover presets, and live component enter/exit transitions — all automatically honoring `prefers-reduced-motion`.',
      },
    },
  },
};

export default meta;

const ENTRANCE_DEMOS = [
  {
    name: 'Fade',
    className: 'sl-anim-fade',
    desc: 'Subtle opacity reveal for content swaps and tab panels.',
  },
  {
    name: 'Fade Up (Page Enter)',
    className: 'sl-anim-fade-up',
    desc: 'Matches Sifr wPageEnter upward settle.',
  },
  {
    name: 'Fade Down',
    className: 'sl-anim-fade-down',
    desc: 'Crisp drop-in for top banners and notifications.',
  },
  {
    name: 'Slide Start (RTL-aware)',
    className: 'sl-anim-slide-start',
    desc: 'Enters from inline-start; mirrors cleanly in Arabic RTL.',
  },
  {
    name: 'Slide End (RTL-aware)',
    className: 'sl-anim-slide-end',
    desc: 'Enters from inline-end; mirrors cleanly in Arabic RTL.',
  },
  {
    name: 'Scale In',
    className: 'sl-anim-scale-in',
    desc: 'Focused card, login panel, and modal entrance.',
  },
  {
    name: 'Spring Pop',
    className: 'sl-anim-pop',
    desc: 'Playful overshoot for badges, checkmarks, and success states.',
  },
] as const;

function MotionPlaygroundInner() {
  const { reducedMotion } = useTheme();
  const toast = useToast();
  const [speed, setSpeed] = useState(1);
  const [replayKey, setReplayKey] = useState(0);
  const [staggerKey, setStaggerKey] = useState(0);
  const [shakeKey, setShakeKey] = useState(0);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [checked, setChecked] = useState(true);
  const [sw, setSw] = useState(true);
  const [chipActive, setChipActive] = useState(true);
  const [progress, setProgress] = useState(74);

  const scaledMotionStyle = {
    '--sl-duration-fast': `${Math.round(120 / speed)}ms`,
    '--sl-duration-base': `${Math.round(200 / speed)}ms`,
    '--sl-duration-slow': `${Math.round(320 / speed)}ms`,
    '--sl-stagger-step': `${Math.round(55 / speed)}ms`,
  } as CSSProperties;

  return (
    <div style={scaledMotionStyle}>
      <Stack gap="6">
        <Inline justify="between" align="center" gap="4" wrap>
          <Stack gap="1">
            <Heading level={1} size="title">
              Motion &amp; Animations
            </Heading>
            <Text variant="label" tone="muted">
              Playback speed: {speed.toFixed(2)}× · Reduced motion:{' '}
              {reducedMotion ? 'Active' : 'Off'}
            </Text>
          </Stack>
          <Button
            variant="primary"
            leadingIcon={RotateCcw}
            onClick={() => {
              setReplayKey((k) => k + 1);
              setStaggerKey((k) => k + 1);
              setShakeKey((k) => k + 1);
              setProgress((p) => (p >= 85 ? 36 : 88));
            }}
          >
            Replay all animations
          </Button>
        </Inline>

        {reducedMotion && (
          <Alert tone="info" title="Reduced motion is active">
            All keyframe animations, hover transforms, shimmer effects, and numeric count-ups
            collapse cleanly for motion-sensitive users.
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

        <Divider label="1. Entrance Presets (opt-in .sl-anim-* classes)" />
        <Grid columns="auto-fit" minItemWidth="15rem" gap="4">
          {ENTRANCE_DEMOS.map((demo) => (
            <Card key={`${demo.className}-${replayKey}`} className={demo.className}>
              <Stack gap="2">
                <Inline justify="between" align="center" gap="2">
                  <Badge tone="primary">{demo.name}</Badge>
                  <Text as="code" variant="caption" mono tone="muted">
                    .{demo.className}
                  </Text>
                </Inline>
                <Text variant="label" tone="muted">
                  {demo.desc}
                </Text>
              </Stack>
            </Card>
          ))}
        </Grid>

        <Divider label="2. Staggered Choreography (.sl-stagger)" />
        <Stack gap="3">
          <Inline justify="between" align="center" gap="2" wrap>
            <Text variant="label" tone="muted">
              Add <code>.sl-stagger</code> to any <code>Grid</code>, <code>Stack</code>, or{' '}
              <code>List</code> for automatic sequential reveals.
            </Text>
            <Button
              size="sm"
              variant="secondary"
              leadingIcon={Play}
              onClick={() => setStaggerKey((k) => k + 1)}
            >
              Replay stagger
            </Button>
          </Inline>
          <Grid
            key={`stagger-${staggerKey}`}
            columns="auto-fit"
            minItemWidth="11rem"
            gap="3"
            className="sl-stagger"
          >
            {[
              { label: 'Groceries', value: 'AED 1,240' },
              { label: 'Transport', value: 'AED 420' },
              { label: 'Utilities', value: 'AED 690' },
              { label: 'Dining', value: 'AED 510' },
              { label: 'Savings', value: 'AED 3,800' },
            ].map((item) => (
              <Card key={item.label} padding="3" className="sl-hover-lift">
                <Stack gap="1">
                  <Text variant="caption" tone="muted">
                    {item.label}
                  </Text>
                  <Text variant="body" weight="semibold" tabular>
                    {item.value}
                  </Text>
                </Stack>
              </Card>
            ))}
          </Grid>
        </Stack>

        <Divider label="3. Feedback, Attention & Ambient Motion" />
        <Grid columns="auto-fit" minItemWidth="16rem" gap="4">
          <Card>
            <Stack gap="3">
              <Inline justify="between" align="center">
                <Badge tone="danger">Error Shake</Badge>
                <Button size="sm" variant="text" onClick={() => setShakeKey((k) => k + 1)}>
                  Trigger
                </Button>
              </Inline>
              <div key={`shake-${shakeKey}`} className="sl-anim-shake">
                <Alert tone="danger" title="Invalid amount">
                  Validation errors use <code>.sl-anim-shake</code> for immediate visual feedback.
                </Alert>
              </div>
            </Stack>
          </Card>

          <Card>
            <Stack gap="3">
              <Badge tone="success">Ambient Indicators</Badge>
              <Inline gap="4" align="center" wrap>
                <Inline gap="2" align="center">
                  <span
                    className="sl-anim-pulse"
                    style={{
                      display: 'inline-block',
                      inlineSize: '0.625rem',
                      blockSize: '0.625rem',
                      borderRadius: 'var(--sl-radius-pill)',
                      backgroundColor: 'var(--sl-success-solid)',
                    }}
                  />
                  <Text variant="label">Live sync (.sl-anim-pulse)</Text>
                </Inline>
                <span className="sl-anim-bounce" style={{ display: 'inline-flex' }}>
                  <Icon icon={Bell} size="md" tone="primary" />
                </span>
                <span
                  className="sl-anim-glow"
                  style={{
                    display: 'inline-flex',
                    padding: 'var(--sl-space-2)',
                    borderRadius: 'var(--sl-radius-pill)',
                    backgroundColor: 'var(--sl-secondary)',
                    color: 'var(--sl-on-secondary)',
                  }}
                >
                  <Icon icon={Sparkles} size="sm" />
                </span>
              </Inline>
            </Stack>
          </Card>

          <Card className="sl-hover-lift">
            <Stack gap="2">
              <Badge tone="info">Hover Lift (.sl-hover-lift)</Badge>
              <Text variant="label" tone="muted">
                Hover this card to feel the subtle elevation lift and shadow transition.
              </Text>
            </Stack>
          </Card>

          <Card className="sl-hover-scale">
            <Stack gap="2">
              <Badge tone="neutral">Hover Scale (.sl-hover-scale)</Badge>
              <Text variant="label" tone="muted">
                Hover and press this card for a smooth tactile scale + detent.
              </Text>
            </Stack>
          </Card>
        </Grid>

        <Divider label="4. Component Enter/Exit & Micro-Interactions" />
        <Grid columns="auto-fit" minItemWidth="18rem" gap="4">
          <Stat
            key={`stat-${replayKey}`}
            hero
            label="Stat count-up"
            numericValue={14820}
            animate
            icon={Zap}
            helperText="Eased requestAnimationFrame count-up (respects reduced motion)"
          />

          <Card>
            <Stack gap="3">
              <Badge tone="neutral">Overlays (Enter &amp; Exit) + Toasts</Badge>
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
                  <Text variant="label">Popovers animate smoothly on both enter and exit.</Text>
                </Popover>
                <Button
                  size="sm"
                  variant="primary"
                  leadingIcon={CheckCircle2}
                  onClick={() => toast.saved()}
                >
                  Toast
                </Button>
              </Inline>
            </Stack>
          </Card>

          <Card>
            <Stack gap="3">
              <Badge tone="neutral">Controls &amp; Detents</Badge>
              <Inline gap="4" wrap align="center">
                <Button variant="primary">Press me</Button>
                <Chip selected={chipActive} onPress={() => setChipActive((v) => !v)}>
                  Interactive chip
                </Chip>
                <Checkbox label="Check pop" isSelected={checked} onChange={setChecked} />
                <Switch label="Switch" isSelected={sw} onChange={setSw} />
              </Inline>
            </Stack>
          </Card>

          <Card>
            <Stack gap="3">
              <Inline justify="between" align="center">
                <Badge tone="neutral">Progress Transitions</Badge>
                <Button
                  size="sm"
                  variant="text"
                  onClick={() => setProgress((p) => (p >= 85 ? 28 : 92))}
                >
                  Animate value
                </Button>
              </Inline>
              <ProgressBar label="Monthly goal" value={progress} showValue />
              <Inline gap="4" align="center">
                <ProgressRing aria-label="Goal progress" value={progress} size={58} />
                <Skeleton lines={2} />
              </Inline>
            </Stack>
          </Card>

          <Card>
            <Stack gap="3">
              <Badge tone="neutral">Tabs &amp; Accordion Reveal</Badge>
              <Tabs
                items={[
                  {
                    id: 't1',
                    label: 'Overview',
                    content: <Text variant="label">Tab content fades cleanly on switch.</Text>,
                  },
                  {
                    id: 't2',
                    label: 'History',
                    content: <Text variant="label">Underline indicator scales smoothly.</Text>,
                  },
                ]}
              />
              <Accordion
                headingLevel={2}
                items={[
                  {
                    id: 'm1',
                    title: 'Expandable section',
                    content: 'Chevron rotates 180° and panel reveals with sl-collapse-in.',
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
          description="Smooth enter + exit scale/lift with subtle scrim blur."
          footer={
            <Button variant="primary" onClick={() => setDialogOpen(false)}>
              Close
            </Button>
          }
        >
          <Text variant="body">
            Try adjusting the speed slider above to 0.25× to watch both the opening and closing
            transitions.
          </Text>
        </Dialog>

        <Sheet
          open={sheetOpen}
          onOpenChange={setSheetOpen}
          title="Animated sheet"
          description="Bottom sheet on phone (<640px); RTL-aware inline-end drawer on desktop."
          footer={
            <Button variant="primary" onClick={() => setSheetOpen(false)}>
              Apply
            </Button>
          }
        >
          <Text variant="body">
            Slides in with emphasized easing and exits cleanly with exit easing. Notice the footer
            stays pinned to the bottom of the desktop drawer.
          </Text>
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
