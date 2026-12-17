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

function buildFrameUrl(
  storyId: string,
  globals: { brand: string; theme: string; locale: string; reducedMotion: string },
): string {
  const params = new URLSearchParams();
  params.set('id', storyId);
  params.set('viewMode', 'story');
  params.set('deviceFrame', '1');
  params.set(
    'globals',
    `brand:${globals.brand};theme:${globals.theme};locale:${globals.locale};reducedMotion:${globals.reducedMotion};deviceView:single`,
  );
  return `iframe.html?${params.toString()}`;
}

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
    deviceView: {
      description: 'Single canvas or side-by-side Phone (390×844) + Desktop (1440×900) frames',
      toolbar: {
        title: 'Viewport',
        icon: 'mobile',
        items: [
          { value: 'single', title: 'Canvas: Single' },
          { value: 'split', title: 'Device View: Phone + Desktop' },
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
    deviceView: 'single',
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
      const deviceView = (context.globals['deviceView'] as string | undefined) ?? 'single';
      const brandMeta = BRAND_APPS[brand] ?? DEFAULT_BRAND_APP;

      const isInsideDeviceFrame =
        typeof window !== 'undefined' &&
        new URLSearchParams(window.location.search).get('deviceFrame') === '1';

      if (deviceView === 'split' && context.viewMode === 'story' && !isInsideDeviceFrame) {
        const src = buildFrameUrl(context.id, {
          brand,
          theme,
          locale,
          reducedMotion: reducedMotion ? 'reduce' : 'off',
        });

        return (
          <ThemeProvider
            brand={brand}
            theme={theme}
            locale={locale}
            reducedMotion={reducedMotion}
            target="document"
            messages={brandMeta}
          >
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'flex-start',
                gap: 'var(--sl-space-6)',
                padding: 'var(--sl-space-4)',
                backgroundColor: 'var(--sl-canvas)',
                minBlockSize: '100vh',
              }}
            >
              <section
                aria-label="Phone frame 390 by 844"
                style={{ display: 'flex', flexDirection: 'column', gap: 'var(--sl-space-2)' }}
              >
                <span className="sl-text sl-text--caption sl-text--muted sl-text--semibold">
                  Phone · 390×844
                </span>
                <div
                  style={{
                    inlineSize: 390,
                    blockSize: 844,
                    border: '1px solid var(--sl-line)',
                    borderRadius: 'var(--sl-radius-sheet)',
                    overflow: 'hidden',
                    boxShadow: 'var(--sl-shadow-lg)',
                    backgroundColor: 'var(--sl-canvas)',
                  }}
                >
                  <iframe
                    title="Phone preview 390x844"
                    src={src}
                    style={{ border: 0, inlineSize: '390px', blockSize: '844px', display: 'block' }}
                  />
                </div>
              </section>

              <section
                aria-label="Desktop frame 1440 by 900"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 'var(--sl-space-2)',
                  flex: '1 1 560px',
                  minInlineSize: 0,
                }}
              >
                <span className="sl-text sl-text--caption sl-text--muted sl-text--semibold">
                  Desktop · 1440×900 (scaled to fit, scrollable)
                </span>
                <div
                  style={{
                    overflowX: 'auto',
                    border: '1px solid var(--sl-line)',
                    borderRadius: 'var(--sl-radius-card)',
                    boxShadow: 'var(--sl-shadow-lg)',
                    backgroundColor: 'var(--sl-canvas)',
                    maxInlineSize: '100%',
                  }}
                >
                  <iframe
                    title="Desktop preview 1440x900"
                    src={src}
                    style={{
                      border: 0,
                      inlineSize: '1440px',
                      blockSize: '900px',
                      display: 'block',
                    }}
                  />
                </div>
              </section>
            </div>
          </ThemeProvider>
        );
      }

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
