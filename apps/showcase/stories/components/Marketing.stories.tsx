import type { Meta, StoryObj } from '@storybook/react-vite';
import { ArrowRight, BellRing, Languages, PieChart, Shield, Wallet, WifiOff } from 'lucide-react';
import {
  ButtonLink,
  Card,
  FeatureGrid,
  Footer,
  Hero,
  Logo,
  Section,
  Stack,
  Stat,
  type FeatureGridItem,
  type FooterLinkGroup,
} from '@silsilalabs/ui';

const meta: Meta<typeof Hero> = {
  title: 'Components/Marketing',
  component: Hero,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          '**Use for** public sites and landing pages, never inside app screens. **Do:** use one `Hero` per page (it carries the `h1`), keep the title under about eight words and give it one primary and at most one secondary action. Put each topic in its own `Section` so it shows up as a labelled region. **Don’t:** stack two `brand` bands next to each other, or write feature descriptions longer than two sentences.',
      },
    },
  },
};

export default meta;

const FEATURES: readonly FeatureGridItem[] = [
  {
    id: 'accounts',
    icon: Wallet,
    title: 'Every account in one place',
    description: 'Cash, cards and savings side by side, in any currency.',
  },
  {
    id: 'insights',
    icon: PieChart,
    title: 'See where it went',
    description: 'Monthly insights that explain changes instead of just charting them.',
  },
  {
    id: 'reminders',
    icon: BellRing,
    title: 'Bills on time',
    description: 'Gentle reminders before anything is due.',
  },
  {
    id: 'private',
    icon: Shield,
    title: 'Private by default',
    description: 'No ads and no selling data. Export or delete it any time.',
  },
  {
    id: 'offline',
    icon: WifiOff,
    title: 'Works offline',
    description: 'Add transactions anywhere; they sync when you are back online.',
  },
  {
    id: 'arabic',
    icon: Languages,
    title: 'English and Arabic',
    description: 'Full right-to-left layout, not a mirrored afterthought.',
  },
];

const FOOTER_GROUPS: readonly FooterLinkGroup[] = [
  {
    id: 'product',
    title: 'Product',
    links: [
      { label: 'Features', href: '#features' },
      { label: 'Pricing', href: '#pricing' },
      { label: 'Changelog', href: '#changelog' },
    ],
  },
  {
    id: 'company',
    title: 'Company',
    links: [
      { label: 'About', href: '#about' },
      { label: 'Contact', href: '#contact' },
    ],
  },
  {
    id: 'legal',
    title: 'Legal',
    links: [
      { label: 'Privacy', href: '#privacy' },
      { label: 'Terms', href: '#terms' },
    ],
  },
];

function ProductPreview() {
  return (
    <Card padding="5" style={{ inlineSize: '100%', maxInlineSize: '22rem' }}>
      <Stack gap="4">
        <Stat label="Left to spend this month" value="AED 2,480.50" hero />
        <Stat label="Spent so far" value="AED 4,019.50" delta="12% less than last month" />
      </Stack>
    </Card>
  );
}

export const LandingPage: StoryObj = {
  name: 'Landing page',
  render: () => (
    <>
      <main>
        <Hero
          eyebrow="Budgeting, calmly"
          title="Know where every dirham goes"
          description="Track spending across every account, plan the month ahead and stay on top of bills without spreadsheets."
          actions={
            <>
              <ButtonLink href="#start" trailingIcon={ArrowRight} flipTrailingIconInRtl>
                Get started
              </ButtonLink>
              <ButtonLink href="#features" variant="secondary">
                See features
              </ButtonLink>
            </>
          }
          note="Free while in beta. No card needed."
          media={<ProductPreview />}
        />
        <Section
          id="features"
          eyebrow="Features"
          title="Built for real months"
          description="Plans that bend when life does, with numbers you can trust."
          tone="sunken"
        >
          <FeatureGrid features={FEATURES} />
        </Section>
        <Section
          title="Start your first month today"
          description="It takes two minutes to add an account."
          tone="brand"
          align="center"
        />
      </main>
      <Footer
        brand={<Logo brand="silsila" variant="lockup" size="sm" adaptive />}
        tagline="Small, calm apps for everyday life."
        groups={FOOTER_GROUPS}
        legal="© 2026 Silsila Labs"
      />
    </>
  ),
};

export const HeroCentered: StoryObj = {
  name: 'Hero: centred, brand tone',
  render: () => (
    <Hero
      eyebrow="Now in beta"
      title="Medicine on time, every time"
      description="Doses, refills and readings in one calm place."
      actions={<ButtonLink href="#start">Join the beta</ButtonLink>}
      align="center"
      tone="brand"
    />
  ),
};

export const HeroLarge: StoryObj = {
  name: 'Hero: lg size, no media',
  render: () => (
    <Hero
      size="lg"
      title="Your media, one search away"
      description="Ask for a film the way you would ask a friend."
      actions={<ButtonLink href="#start">Open Khabar</ButtonLink>}
    />
  ),
};

export const FeatureGridTwoColumns: StoryObj = {
  name: 'FeatureGrid: two columns',
  render: () => (
    <Section title="Why people switch" titleSize="title">
      <FeatureGrid features={FEATURES.slice(0, 4)} columns={2} />
    </Section>
  ),
};

export const FooterOnly: StoryObj = {
  name: 'Footer',
  render: () => (
    <Footer
      brand={<Logo brand="silsila" variant="lockup" size="sm" adaptive />}
      tagline="Small, calm apps for everyday life."
      groups={[
        ...FOOTER_GROUPS,
        {
          id: 'elsewhere',
          title: 'Elsewhere',
          links: [{ label: 'GitHub', href: 'https://github.com/silsilalabs', external: true }],
        },
      ]}
      legal="© 2026 Silsila Labs"
    />
  ),
};
