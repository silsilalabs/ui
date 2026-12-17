import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const INDEX_PATH = resolve(import.meta.dirname, '..', 'storybook-static', 'index.json');
const storybookIndex = JSON.parse(readFileSync(INDEX_PATH, 'utf8')) as {
  entries: Record<string, { type: string; id: string; title: string; name: string }>;
};

const ALL_STORY_IDS = Object.values(storybookIndex.entries)
  .filter((entry) => entry.type === 'story')
  .map((entry) => entry.id)
  .sort();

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

async function expectNoSeriousAxeIssues(page: Page, contextLabel: string) {
  const results = await new AxeBuilder({ page }).include('#storybook-root').analyze();

  const serious = results.violations.filter(
    (v) => v.impact === 'serious' || v.impact === 'critical',
  );
  expect(
    serious,
    `Serious/critical axe violations on ${contextLabel}:\n${JSON.stringify(
      serious.map((v) => ({
        id: v.id,
        impact: v.impact,
        help: v.help,
        nodes: v.nodes.map((n) => ({ html: n.html, failureSummary: n.failureSummary })),
      })),
      null,
      2,
    )}`,
  ).toEqual([]);
}

test.describe('Example screens: visual regression, RTL, dark mode & axe', () => {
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

        await expectNoSeriousAxeIssues(page, `${testInfo.project.name}/${slug}`);
        await expect(page).toHaveScreenshot(`${slug}.png`, { fullPage: false });
      });
    }
  }
});

test.describe('All brands contrast & axe check on Home Dashboard', () => {
  for (const brand of ['zewar', 'khabar', 'sabr'] as const) {
    for (const theme of ['light', 'dark'] as const) {
      test(`${brand}-${theme}`, async ({ page }, testInfo) => {
        await openStory(page, 'screens-example-screens--home-dashboard', {
          brand,
          theme,
          locale: 'en',
        });
        await expectNoSeriousAxeIssues(page, `${testInfo.project.name}/${brand}-${theme}`);
      });
    }
  }
});

test.describe('Axe accessibility sweep across every showcase story', () => {
  for (const storyId of ALL_STORY_IDS) {
    if ((EXAMPLE_SCREENS as readonly string[]).includes(storyId)) continue;
    test(`axe: ${storyId}`, async ({ page }, testInfo) => {
      await openStory(page, storyId, { brand: 'sifr', theme: 'light', locale: 'en' });
      await expectNoSeriousAxeIssues(page, `${testInfo.project.name}/${storyId}`);
    });
  }
});
