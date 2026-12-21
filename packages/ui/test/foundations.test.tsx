import { createRef } from 'react';
import { render, screen } from '@testing-library/react';
import axe from 'axe-core';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { describe, expect, it } from 'vitest';
import {
  AppIcon,
  Divider,
  Grid,
  Heading,
  Icon,
  Inline,
  Logo,
  Stack,
  Text,
  ThemeProvider,
  VisuallyHidden,
  cx,
  useMessages,
  useTheme,
  variants,
} from '../src/index.js';

async function expectNoAxeViolations(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: {
      // jsdom does not compute CSS backgrounds for color-contrast; token contrast is verified in @silsilalabs/tokens tests.
      'color-contrast': { enabled: false },
    },
  });
  expect(results.violations).toEqual([]);
}

describe('variants() & cx()', () => {
  it('maps variants, defaults, compound variants, and extra className to sl-* classes', () => {
    const sample = variants({
      base: 'sl-sample',
      variants: {
        tone: { primary: 'sl-sample--primary', danger: 'sl-sample--danger' },
        compact: { true: 'sl-sample--compact', false: '' },
      },
      defaultVariants: { tone: 'primary', compact: false },
      compoundVariants: [
        { when: { tone: 'danger', compact: true }, className: 'sl-sample--danger-compact' },
      ],
    });

    expect(sample()).toBe('sl-sample sl-sample--primary');
    expect(sample({ tone: 'danger', compact: true, className: 'app-extra' })).toBe(
      'sl-sample sl-sample--danger sl-sample--compact sl-sample--danger-compact app-extra',
    );
    expect(cx('a', false, undefined, null, 'b')).toBe('a b');
  });
});

describe('ThemeProvider & Messages integration', () => {
  function ThemeProbe() {
    const theme = useTheme();
    const { t, locale, dir } = useMessages();
    return (
      <div>
        <span data-testid="meta">
          {theme.brand}|{theme.resolvedTheme}|{locale}|{dir}|{String(theme.reducedMotion)}
        </span>
        <span data-testid="msg">{t('auth.signInTitle')}</span>
        <span data-testid="plural">{t('filter.activeCount', { count: 2 })}</span>
      </div>
    );
  }

  it('applies data-brand, data-theme, lang, dir, and reduced-motion to documentElement', () => {
    render(
      <ThemeProvider
        brand="khabar"
        theme="dark"
        locale="ar"
        reducedMotion
        messages={{ app: 'Khabar', appAr: 'خبر' }}
      >
        <ThemeProbe />
      </ThemeProvider>,
    );

    expect(document.documentElement.dataset.brand).toBe('khabar');
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(document.documentElement.lang).toBe('ar');
    expect(document.documentElement.dir).toBe('rtl');
    expect(document.documentElement.dataset.reducedMotion).toBe('true');

    expect(screen.getByTestId('meta')).toHaveTextContent('khabar|dark|ar|rtl|true');
    expect(screen.getByTestId('msg')).toHaveTextContent('تسجيل الدخول إلى خبر');
    expect(screen.getByTestId('plural')).toHaveTextContent('فلتران نشطان');
  });

  it('supports scoped mode without mutating documentElement', () => {
    document.documentElement.dataset.brand = 'sifr';
    document.documentElement.dataset.theme = 'light';

    const { container } = render(
      <ThemeProvider brand="zewar" theme="black" locale="en" target="scoped">
        <ThemeProbe />
      </ThemeProvider>,
    );

    const scope = container.querySelector('.sl-theme-scope');
    expect(scope).toHaveAttribute('data-brand', 'zewar');
    expect(scope).toHaveAttribute('data-theme', 'black');
    expect(scope).toHaveAttribute('dir', 'ltr');
    expect(document.documentElement.dataset.brand).toBe('sifr');
    expect(document.documentElement.dataset.theme).toBe('light');
  });

  it('sets data-density and data-contrast only when asked', () => {
    function DensityProbe() {
      const { density, contrast } = useTheme();
      return <span data-testid="dc">{`${String(density)}|${String(contrast)}`}</span>;
    }

    const { rerender } = render(
      <ThemeProvider density="compact" contrast="more">
        <DensityProbe />
      </ThemeProvider>,
    );
    expect(document.documentElement.dataset.density).toBe('compact');
    expect(document.documentElement.dataset.contrast).toBe('more');
    expect(screen.getByTestId('dc')).toHaveTextContent('compact|more');

    rerender(
      <ThemeProvider>
        <DensityProbe />
      </ThemeProvider>,
    );
    expect(document.documentElement.dataset.density).toBeUndefined();
    expect(document.documentElement.dataset.contrast).toBeUndefined();
    expect(screen.getByTestId('dc')).toHaveTextContent('undefined|undefined');

    const { container } = render(
      <ThemeProvider target="scoped" density="comfortable" contrast="standard">
        <span>scoped</span>
      </ThemeProvider>,
    );
    const scope = container.querySelector('.sl-theme-scope');
    expect(scope).toHaveAttribute('data-density', 'comfortable');
    expect(scope).toHaveAttribute('data-contrast', 'standard');
  });
});

describe('Layout, Typography, Icon, Brand, and Utility foundations', () => {
  it('renders layout primitives, forwards refs, and accepts className and native props', () => {
    const stackRef = createRef<HTMLElement>();
    const inlineRef = createRef<HTMLElement>();
    const gridRef = createRef<HTMLElement>();

    render(
      <Stack
        ref={stackRef}
        as="section"
        gap="5"
        padding="4"
        className="custom-stack"
        data-testid="stack"
      >
        <Inline ref={inlineRef} gap="2" justify="between" wrap={false} data-testid="inline">
          <span>One</span>
          <span>Two</span>
        </Inline>
        <Grid ref={gridRef} columns="auto-fit" minItemWidth="12rem" gap="3" data-testid="grid">
          <div>Cell A</div>
          <div>Cell B</div>
        </Grid>
      </Stack>,
    );

    expect(stackRef.current?.tagName).toBe('SECTION');
    expect(screen.getByTestId('stack')).toHaveClass(
      'sl-stack',
      'sl-gap-5',
      'sl-pad-4',
      'custom-stack',
    );
    expect(inlineRef.current).toHaveClass(
      'sl-inline',
      'sl-gap-2',
      'sl-justify-between',
      'sl-inline--nowrap',
    );
    expect(gridRef.current).toHaveClass('sl-grid', 'sl-grid--cols-auto-fit', 'sl-gap-3');
    expect(gridRef.current?.style.getPropertyValue('--sl-grid-min')).toBe('12rem');
  });

  it('renders marketing display Heading sizes without changing the level', () => {
    render(
      <>
        <Heading level={1} size="display-xl">
          Budget calmly
        </Heading>
        <Heading level={2} size="display-lg">
          Every account in one place
        </Heading>
      </>,
    );

    const xl = screen.getByRole('heading', { level: 1, name: 'Budget calmly' });
    const lg = screen.getByRole('heading', { level: 2, name: 'Every account in one place' });
    expect(xl).toHaveClass('sl-heading', 'sl-heading--display-xl');
    expect(lg).toHaveClass('sl-heading', 'sl-heading--display-lg');
  });

  it('renders Heading, Text, Icon, VisuallyHidden, Divider, Logo, and AppIcon with zero axe issues', async () => {
    const headingRef = createRef<HTMLHeadingElement>();
    const textRef = createRef<HTMLElement>();

    const { container } = render(
      <ThemeProvider brand="sifr" theme="dark" locale="en" target="scoped">
        <main>
          <Stack gap="4">
            <Heading ref={headingRef} level={1}>
              Monthly overview
            </Heading>
            <Text ref={textRef} variant="label" tone="muted" tabular>
              AED 4,250.00
            </Text>
            <Inline gap="3">
              <Icon icon={CheckCircle2} tone="success" label="Verified" />
              <Icon icon={ArrowRight} flipInRtl data-testid="rtl-arrow" />
            </Inline>
            <VisuallyHidden focusable>
              <a href="#main-content">Skip to main content</a>
            </VisuallyHidden>
            <Divider label="Or continue with" spacing="3" />
            <Divider orientation="vertical" />
            <Inline gap="4">
              <Logo brand="sifr" variant="lockup" size="md" clearSpace />
              <Logo brand="silsila" variant="mark-ink" size="sm" decorative />
              <AppIcon brand="sabr" size="lg" />
            </Inline>
          </Stack>
        </main>
      </ThemeProvider>,
    );

    expect(headingRef.current?.tagName).toBe('H1');
    expect(headingRef.current).toHaveClass('sl-heading', 'sl-heading--display');
    expect(textRef.current).toHaveClass('sl-text', 'sl-text--label', 'sl-tone-muted', 'sl-tabular');

    expect(screen.getByRole('img', { name: 'Verified' })).toBeInTheDocument();
    expect(screen.getByTestId('rtl-arrow')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByTestId('rtl-arrow')).toHaveClass('sl-icon--flip-rtl');

    expect(screen.getByRole('img', { name: 'Sifr' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Sabr' })).toBeInTheDocument();
    expect(screen.getAllByRole('separator')).toHaveLength(2);

    await expectNoAxeViolations(container);
  });
});
