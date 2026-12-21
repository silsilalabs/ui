import { expect, test, type Page } from '@playwright/test';

const EXAMPLE_SCREENS = [
  'screens-example-screens--login',
  'screens-example-screens--home-dashboard',
  'screens-example-screens--list-with-filters',
  'screens-example-screens--table-with-bulk-actions',
  'screens-example-screens--form-with-validation',
  'screens-example-screens--settings',
  'screens-example-screens--empty-and-error',
] as const;

const MATRIX = [
  { name: 'light-ltr', brand: 'sifr', theme: 'light', locale: 'en' },
  { name: 'dark-ltr', brand: 'sifr', theme: 'dark', locale: 'en' },
  { name: 'light-rtl', brand: 'sifr', theme: 'light', locale: 'ar' },
  { name: 'dark-rtl', brand: 'sifr', theme: 'dark', locale: 'ar' },
] as const;

async function openStory(
  page: Page,
  storyId: string,
  globals: { brand: string; theme: string; locale: string },
) {
  const params = new URLSearchParams({
    id: storyId,
    viewMode: 'story',
    globals: `brand:${globals.brand};theme:${globals.theme};locale:${globals.locale};reducedMotion:reduce;deviceView:single`,
  });
  await page.goto(`/iframe.html?${params.toString()}`, { waitUntil: 'networkidle' });
  await page.waitForSelector('#storybook-root > *', { state: 'visible' });
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
}

test.describe('Example screens: visual regression, RTL & dark mode', () => {
  for (const storyId of EXAMPLE_SCREENS) {
    for (const variant of MATRIX) {
      const slug = `${storyId.replace('screens-example-screens--', '')}-${variant.name}`;

      test(`${slug}`, async ({ page }, testInfo) => {
        await openStory(page, storyId, variant);

        // Verify document attributes match requested brand/theme/direction
        await expect(page.locator('html')).toHaveAttribute('data-brand', variant.brand);
        await expect(page.locator('html')).toHaveAttribute('data-theme', variant.theme);
        await expect(page.locator('html')).toHaveAttribute(
          'dir',
          variant.locale === 'ar' ? 'rtl' : 'ltr',
        );

        // Guard against unintended horizontal overflow on phone viewports
        if (testInfo.project.name === 'phone') {
          const overflow = await page.evaluate(
            () => document.documentElement.scrollWidth - window.innerWidth,
          );
          expect(overflow, `Horizontal overflow on phone for ${slug}`).toBeLessThanOrEqual(2);
        }

        await expect(page).toHaveScreenshot(`${slug}.png`, { fullPage: false });
      });
    }
  }
});
