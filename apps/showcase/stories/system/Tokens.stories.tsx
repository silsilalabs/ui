import type { Meta, StoryObj } from '@storybook/react-vite';
import { chartColors, getPalette, tokens } from '@silsilalabs/tokens';
import {
  Badge,
  Card,
  Divider,
  Grid,
  Heading,
  Inline,
  Stack,
  Text,
  useTheme,
} from '@silsilalabs/ui';

const meta: Meta = {
  title: 'System/Tokens',
  tags: ['autodocs'],
  parameters: {
    docs: {
      description: {
        component:
          'Live reference for `@silsilalabs/tokens`. Switch Brand and Theme in the top toolbar to inspect resolved colour roles, computed WCAG 2.2 contrast ratios, type scale, spacing, radii, shadows, and chart colours.',
      },
    },
  },
};

export default meta;

function hexToRgb(hex: string): [number, number, number] | null {
  const clean = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  return [
    Number.parseInt(clean.slice(0, 2), 16),
    Number.parseInt(clean.slice(2, 4), 16),
    Number.parseInt(clean.slice(4, 6), 16),
  ];
}

function relativeLuminance([r, g, b]: [number, number, number]): number {
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function contrastRatio(fgHex: string, bgHex: string): number | null {
  const a = hexToRgb(fgHex);
  const b = hexToRgb(bgHex);
  if (!a || !b) return null;
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  const lighter = Math.max(la, lb);
  const darker = Math.min(la, lb);
  return (lighter + 0.05) / (darker + 0.05);
}

function SwatchCard({
  name,
  token,
  value,
  againstLabel,
  againstValue,
  minRatio = 4.5,
}: {
  readonly name: string;
  readonly token: string;
  readonly value: string;
  readonly againstLabel?: string;
  readonly againstValue?: string;
  readonly minRatio?: number;
}) {
  const ratio = againstValue ? contrastRatio(value, againstValue) : null;
  return (
    <Card padding="3">
      <Stack gap="2">
        <div
          style={{
            blockSize: '3.25rem',
            borderRadius: 'var(--sl-radius-control)',
            backgroundColor: value,
            border: '1px solid var(--sl-line)',
          }}
        />
        <Inline justify="between" align="center" gap="2">
          <Text as="span" variant="label" weight="semibold">
            {name}
          </Text>
          {ratio !== null && (
            <Badge tone={ratio >= minRatio ? 'success' : 'danger'}>{ratio.toFixed(2)}:1</Badge>
          )}
        </Inline>
        <Text as="code" variant="caption" mono tone="muted">
          {token}
        </Text>
        <Text as="span" variant="caption" mono tone="muted">
          {value}
          {againstLabel ? ` vs ${againstLabel}` : ''}
        </Text>
      </Stack>
    </Card>
  );
}

function TokensPage() {
  const { brand, resolvedTheme } = useTheme();
  const palette = getPalette(brand, resolvedTheme);
  const activeCharts = resolvedTheme === 'light' ? chartColors.light : chartColors.dark;

  return (
    <Stack gap="6">
      <Stack gap="1">
        <Heading level={1} size="title">
          Design Tokens
        </Heading>
        <Text variant="label" tone="muted">
          Active brand: <strong>{brand}</strong> · Theme: <strong>{resolvedTheme}</strong>
        </Text>
      </Stack>

      <Divider label="Brand & Accent Roles" />
      <Grid columns="auto-fit" minItemWidth="13rem" gap="4">
        <SwatchCard
          name="Primary"
          token="--sl-primary"
          value={palette.primary}
          againstLabel="surface"
          againstValue={palette.surface}
        />
        <SwatchCard
          name="On Primary"
          token="--sl-on-primary"
          value={palette['on-primary']}
          againstLabel="primary"
          againstValue={palette.primary}
        />
        <SwatchCard name="Secondary" token="--sl-secondary" value={palette.secondary} />
        <SwatchCard
          name="On Secondary"
          token="--sl-on-secondary"
          value={palette['on-secondary']}
          againstLabel="secondary"
          againstValue={palette.secondary}
        />
        <SwatchCard name="Icon BG" token="--sl-icon-bg" value={palette['icon-bg']} />
        <SwatchCard name="Highlight" token="--sl-highlight" value={palette.highlight} />
        <SwatchCard
          name="Focus Ring"
          token="--sl-focus-ring"
          value={palette['focus-ring']}
          againstLabel="canvas"
          againstValue={palette.canvas}
          minRatio={3}
        />
      </Grid>

      <Divider label="Neutral Surfaces & Text" />
      <Grid columns="auto-fit" minItemWidth="13rem" gap="4">
        <SwatchCard name="Canvas" token="--sl-canvas" value={palette.canvas} />
        <SwatchCard name="Surface" token="--sl-surface" value={palette.surface} />
        <SwatchCard
          name="Surface Raised"
          token="--sl-surface-raised"
          value={palette['surface-raised']}
        />
        <SwatchCard name="Sunken" token="--sl-sunken" value={palette.sunken} />
        <SwatchCard
          name="Text"
          token="--sl-text"
          value={palette.text}
          againstLabel="surface"
          againstValue={palette.surface}
        />
        <SwatchCard
          name="Muted"
          token="--sl-muted"
          value={palette.muted}
          againstLabel="surface"
          againstValue={palette.surface}
        />
        <SwatchCard
          name="Control Border"
          token="--sl-control-border"
          value={palette['control-border']}
          againstLabel="surface"
          againstValue={palette.surface}
          minRatio={3}
        />
        <SwatchCard name="Line" token="--sl-line" value={palette.line} />
      </Grid>

      <Divider label="Status Roles" />
      <Grid columns="auto-fit" minItemWidth="13rem" gap="4">
        {(['success', 'warning', 'danger', 'info'] as const).map((status) => (
          <SwatchCard
            key={status}
            name={`${status[0]?.toUpperCase()}${status.slice(1)} FG`}
            token={`--sl-${status}-fg`}
            value={palette[`${status}-fg`]}
            againstLabel={`${status}-bg`}
            againstValue={palette[`${status}-bg`]}
          />
        ))}
        {(['success', 'warning', 'danger', 'info'] as const).map((status) => (
          <SwatchCard
            key={`${status}-solid`}
            name={`${status[0]?.toUpperCase()}${status.slice(1)} Solid`}
            token={`--sl-${status}-solid`}
            value={palette[`${status}-solid`]}
            againstLabel={`on-${status}`}
            againstValue={palette[`on-${status}`]}
          />
        ))}
      </Grid>

      <Divider label="Typography Scale" />
      <Card>
        <Stack gap="4">
          {(
            Object.entries(tokens.shared.type) as [string, { size: number; lineHeight: number }][]
          ).map(([name, spec]) => (
            <Inline key={name} justify="between" align="baseline" gap="4" wrap>
              <span
                style={{
                  fontSize: `var(--sl-type-${name}-size)`,
                  lineHeight: `var(--sl-type-${name}-line)`,
                  fontWeight: name === 'display' || name === 'title' ? 700 : 500,
                }}
              >
                {name} — Silsila Labs · مختبرات سلسلة · 12,450.00
              </span>
              <Text as="code" variant="caption" mono tone="muted">
                {spec.size}px / {spec.lineHeight}
              </Text>
            </Inline>
          ))}
        </Stack>
      </Card>

      <Divider label="Spacing, Radii & Elevation" />
      <Grid columns="auto-fit" minItemWidth="18rem" gap="4">
        <Card>
          <Stack gap="3">
            <Heading level={3} size="section">
              Spacing Scale
            </Heading>
            {(Object.entries(tokens.shared.space) as [string, number][]).map(([step, px]) => (
              <Inline key={step} align="center" gap="3">
                <Text
                  as="code"
                  variant="caption"
                  mono
                  tone="muted"
                  style={{ inlineSize: '6.5rem' }}
                >
                  --sl-space-{step}
                </Text>
                <div
                  style={{
                    inlineSize: `${px}px`,
                    blockSize: '0.875rem',
                    borderRadius: '4px',
                    backgroundColor: 'var(--sl-primary)',
                  }}
                />
                <Text as="span" variant="caption" mono tone="muted">
                  {px}px
                </Text>
              </Inline>
            ))}
          </Stack>
        </Card>

        <Card>
          <Stack gap="3">
            <Heading level={3} size="section">
              Radii & Shadows
            </Heading>
            <Inline gap="3" wrap>
              {(Object.entries(tokens.shared.radius) as [string, number][]).map(([name, px]) => (
                <div
                  key={name}
                  style={{
                    padding: 'var(--sl-space-3) var(--sl-space-4)',
                    border: '1px solid var(--sl-control-border)',
                    borderRadius: `var(--sl-radius-${name})`,
                    backgroundColor: 'var(--sl-surface-raised)',
                  }}
                >
                  <Text as="span" variant="caption" mono>
                    {name} ({px}px)
                  </Text>
                </div>
              ))}
            </Inline>
            <Grid columns="2" gap="3">
              {(['sm', 'md', 'lg', 'xl'] as const).map((level) => (
                <div
                  key={level}
                  style={{
                    padding: 'var(--sl-space-4)',
                    borderRadius: 'var(--sl-radius-card)',
                    backgroundColor: 'var(--sl-surface-raised)',
                    boxShadow: `var(--sl-shadow-${level})`,
                    border: '1px solid var(--sl-line)',
                  }}
                >
                  <Text as="span" variant="caption" mono>
                    --sl-shadow-{level}
                  </Text>
                </div>
              ))}
            </Grid>
          </Stack>
        </Card>
      </Grid>

      <Divider label="Chart Colours (tokens.ts)" />
      <Inline gap="3" wrap>
        {activeCharts.map((color, idx) => (
          <div
            key={`${color}-${idx}`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 'var(--sl-space-2)',
              padding: 'var(--sl-space-2) var(--sl-space-3)',
              borderRadius: 'var(--sl-radius-pill)',
              border: '1px solid var(--sl-line)',
              backgroundColor: 'var(--sl-surface)',
            }}
          >
            <span
              style={{
                inlineSize: '1rem',
                blockSize: '1rem',
                borderRadius: 'var(--sl-radius-pill)',
                backgroundColor: color,
              }}
            />
            <Text as="code" variant="caption" mono>
              [{idx}] {color}
            </Text>
          </div>
        ))}
      </Inline>
    </Stack>
  );
}

export const AllTokens: StoryObj = {
  render: () => <TokensPage />,
};
