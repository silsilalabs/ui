import type { Preview } from '@storybook/react-vite';
import type { Locale } from '@silsilalabs/messages';
import type { BrandName, ThemeMode } from '@silsilalabs/tokens';
import { ThemeProvider } from '@silsilalabs/ui';
import '@silsilalabs/ui/styles.css';

const DEFAULT_BRAND_APP = {
  app: 'Silsila',
  appFull: 'Silsila Labs',
  appAr: 'سلسلة',
  appFullAr: 'مختبرات سلسلة',
} as const;

const BRAND_APPS: Record<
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
  neutral: DEFAULT_BRAND_APP,
};

const preview: Preview = {
  globalTypes: {
    brand: {
      description: 'Active Silsila Labs brand palette',
      toolbar: {
        title: 'Brand',
        icon: 'paintbrush',
        items: [
          { value: 'sifr', title: 'Sifr (Plum)' },
          { value: 'zewar', title: 'Zewar (Sapphire)' },
          { value: 'khabar', title: 'Khabar (Claret)' },
          { value: 'sabr', title: 'Sabr (Teal)' },
          { value: 'neutral', title: 'Neutral' },
        ],
        dynamicTitle: true,
      },
    },
    theme: {
      description: 'Color theme mode',
      toolbar: {
        title: 'Theme',
        icon: 'mirror',
        items: [
          { value: 'light', title: 'Light' },
          { value: 'dark', title: 'Dark' },
          { value: 'black', title: 'Black (OLED)' },
        ],
        dynamicTitle: true,
      },
    },
    locale: {
      description: 'Language and text direction',
      toolbar: {
        title: 'Locale',
        icon: 'globe',
        items: [
          { value: 'en', title: 'English (LTR)' },
          { value: 'ar', title: 'العربية (RTL)' },
        ],
        dynamicTitle: true,
      },
    },
    reducedMotion: {
      description: 'Simulate prefers-reduced-motion',
      toolbar: {
        title: 'Motion',
        icon: 'accessibility',
        items: [
          { value: 'off', title: 'Motion: Full' },
          { value: 'reduce', title: 'Motion: Reduced' },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: {
    brand: 'sifr',
    theme: 'light',
    locale: 'en',
    reducedMotion: 'off',
  },
  parameters: {
    layout: 'padded',
    backgrounds: { disable: true },
    a11y: {
      test: 'todo',
    },
    viewport: {
      options: {
        phone: { name: 'Phone (390×844)', styles: { width: '390px', height: '844px' } },
        tablet: { name: 'Tablet (768×1024)', styles: { width: '768px', height: '1024px' } },
        desktop: { name: 'Desktop (1440×900)', styles: { width: '1440px', height: '900px' } },
      },
    },
  },
  decorators: [
    (Story, context) => {
      const brand = (context.globals['brand'] as BrandName | undefined) ?? 'sifr';
      const theme = (context.globals['theme'] as ThemeMode | undefined) ?? 'light';
      const locale = (context.globals['locale'] as Locale | undefined) ?? 'en';
      const reducedMotion = context.globals['reducedMotion'] === 'reduce';
      const brandMeta = BRAND_APPS[brand] ?? DEFAULT_BRAND_APP;

      return (
        <ThemeProvider
          brand={brand}
          theme={theme}
          locale={locale}
          reducedMotion={reducedMotion}
          target="document"
          messages={brandMeta}
        >
          <Story />
        </ThemeProvider>
      );
    },
  ],
};

export default preview;
