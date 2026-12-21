import { createRef } from 'react';
import { render, screen, within } from '@testing-library/react';
import axe from 'axe-core';
import { Shield, Wallet } from 'lucide-react';
import { describe, expect, it } from 'vitest';
import {
  ButtonLink,
  FeatureGrid,
  Footer,
  Hero,
  Logo,
  Section,
  ThemeProvider,
} from '../src/index.js';

async function expectNoAxeViolations(container: HTMLElement) {
  const results = await axe.run(container, {
    rules: { 'color-contrast': { enabled: false } },
  });
  expect(results.violations).toEqual([]);
}

function Page({ locale = 'en' as const }: { locale?: 'en' | 'ar' }) {
  return (
    <ThemeProvider brand="sifr" theme="light" locale={locale} target="scoped">
      <main>
        <Hero
          eyebrow="Sifr"
          title="Budget calmly"
          description="Every account, bill and goal in one place."
          actions={<ButtonLink href="#start">Get started</ButtonLink>}
          media={<Logo brand="sifr" variant="mark" size="lg" decorative />}
          note="Free while in beta"
        />
        <Section
          eyebrow="Why Sifr"
          title="Built for real months"
          description="Plans that bend when life does."
          tone="sunken"
          align="center"
        >
          <FeatureGrid
            features={[
              {
                id: 'accounts',
                icon: Wallet,
                title: 'All accounts',
                description: 'Cash and cards.',
              },
              {
                id: 'private',
                icon: Shield,
                title: 'Private',
                description: 'Your data stays yours.',
              },
            ]}
          />
        </Section>
      </main>
      <Footer
        brand={<Logo brand="silsila" variant="lockup" size="sm" />}
        tagline="Small, calm apps."
        groups={[
          {
            id: 'product',
            title: 'Product',
            links: [
              { label: 'Sifr', href: '/sifr' },
              { label: 'Status', href: 'https://example.com', external: true },
            ],
          },
          { id: 'legal', title: 'Legal', links: [{ label: 'Privacy', href: '/privacy' }] },
        ]}
        legal="© 2026 Silsila Labs"
      />
    </ThemeProvider>
  );
}

describe('Marketing pieces', () => {
  it('builds a page outline with an h1 hero, labelled sections and a footer nav', async () => {
    const { container } = render(<Page />);

    const hero = screen.getByRole('region', { name: 'Budget calmly' });
    expect(within(hero).getByRole('heading', { level: 1 })).toHaveClass('sl-heading--display-xl');
    expect(hero).toHaveClass('sl-mkt-band--plain', 'sl-hero--with-media');
    expect(within(hero).getByRole('link', { name: 'Get started' })).toBeInTheDocument();

    const section = screen.getByRole('region', { name: 'Built for real months' });
    expect(section).toHaveClass('sl-mkt-band--sunken');
    expect(within(section).getByRole('heading', { level: 2 })).toHaveClass('sl-heading--display');

    const list = within(section).getByRole('list');
    expect(within(list).getAllByRole('listitem')).toHaveLength(2);
    expect(within(list).getAllByRole('heading', { level: 3 })).toHaveLength(2);

    const nav = screen.getByRole('navigation', { name: 'Footer' });
    expect(within(nav).getAllByRole('heading', { level: 2 })).toHaveLength(2);
    const external = within(nav).getByRole('link', { name: /Status/ });
    expect(external).toHaveAttribute('target', '_blank');
    expect(external).toHaveAttribute('rel', 'noopener noreferrer');
    expect(external).toHaveTextContent('(opens in a new tab)');
    expect(screen.getByRole('contentinfo')).toHaveTextContent('© 2026 Silsila Labs');

    await expectNoAxeViolations(container);
  });

  it('localises the footer landmark name', () => {
    render(<Page locale="ar" />);
    expect(screen.getByRole('navigation', { name: 'روابط التذييل' })).toBeInTheDocument();
  });

  it('forwards refs, merges className and honours size, level, columns and tone', () => {
    const heroRef = createRef<HTMLElement>();
    const sectionRef = createRef<HTMLElement>();
    const gridRef = createRef<HTMLUListElement>();
    const footerRef = createRef<HTMLElement>();

    render(
      <>
        <Hero ref={heroRef} className="x" title="Lg" size="lg" headingLevel={2} tone="brand" />
        <Section ref={sectionRef} aria-label="Plain" titleSize="title">
          <p>Body</p>
        </Section>
        <FeatureGrid ref={gridRef} columns={4} features={[{ title: 'One' }]} headingLevel={4} />
        <Footer
          ref={footerRef}
          navLabel="Site"
          groups={[{ title: 'A', links: [{ label: 'B', href: '/b' }] }]}
        />
      </>,
    );

    expect(heroRef.current).toHaveClass('x', 'sl-hero', 'sl-mkt-band--brand');
    expect(screen.getByRole('heading', { level: 2, name: 'Lg' })).toHaveClass(
      'sl-heading--display-lg',
    );
    expect(sectionRef.current).toHaveAccessibleName('Plain');
    expect(sectionRef.current).not.toHaveAttribute('aria-labelledby');
    expect(gridRef.current?.style.getPropertyValue('--sl-feature-cols')).toBe('4');
    expect(screen.getByRole('heading', { level: 4, name: 'One' })).toBeInTheDocument();
    expect(footerRef.current?.tagName).toBe('FOOTER');
    expect(screen.getByRole('navigation', { name: 'Site' })).toBeInTheDocument();
  });
});
