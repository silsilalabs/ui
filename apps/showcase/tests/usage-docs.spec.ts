import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { LOCALES, type Locale } from './support/storybook.js';

interface IndexEntry {
  readonly type: string;
  readonly id: string;
}

const INDEX_PATH = resolve(import.meta.dirname, '..', 'storybook-static', 'index.json');

/** Every usage page (MDX docs entry) in the built showcase. */
const USAGE_PAGES = Object.values(
  (JSON.parse(readFileSync(INDEX_PATH, 'utf8')) as { entries: Record<string, IndexEntry> }).entries,
)
  .filter((entry) => entry.type === 'docs' && entry.id.startsWith('usage-'))
  .map((entry) => entry.id)
  .sort();

// Live examples are stories, which a11y.spec.ts already sweeps in every brand and theme.
// Code blocks and the canvas toolbars are Storybook's own chrome.
const EXCLUDE = ['.docs-story', '.docblock-code-toggle', 'pre', '.sb-anchor'];
const PAGE_ONLY_RULES = ['region', 'landmark-one-main', 'page-has-heading-one'];

async function openUsagePage(
  page: import('@playwright/test').Page,
  id: string,
  locale: Locale,
): Promise<string[]> {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const params = new URLSearchParams({
    id,
    viewMode: 'docs',
    globals: `brand:sifr;theme:light;locale:${locale};reducedMotion:reduce;deviceView:single`,
  });
  await page.goto(`/iframe.html?${params.toString()}`, { waitUntil: 'networkidle' });
  await page.waitForSelector('#storybook-docs h1', { state: 'visible' });
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  });
  return errors;
}

test.describe('usage pages render and pass axe (en/ar)', () => {
  test.skip(
    ({ viewport }) => (viewport?.width ?? 0) < 640,
    'usage pages are checked at desktop size',
  );

  test('every exported component has usage pages to check', () => {
    expect(USAGE_PAGES.length).toBeGreaterThan(100);
  });

  for (const id of USAGE_PAGES) {
    for (const locale of LOCALES) {
      test(`${id} [${locale}]`, async ({ page }) => {
        const errors = await openUsagePage(page, id, locale);
        await expect(page.locator('.sb-errordisplay:visible')).toHaveCount(0);
        expect(errors, `page errors on ${id}`).toEqual([]);

        const builder = new AxeBuilder({ page }).include('#storybook-docs');
        for (const selector of EXCLUDE) builder.exclude(selector);
        builder.disableRules(PAGE_ONLY_RULES);
        const results = await builder.analyze();
        const findings = results.violations.map((v) => ({
          rule: v.id,
          help: v.help,
          // Target plus axe's own summary (for contrast: the colours and the ratio).
          nodes: v.nodes.map((n) => `${n.target.join(' ')}: ${n.failureSummary ?? ''}`),
        }));
        expect(findings, `axe violations on ${id} (${locale})`).toEqual([]);
      });
    }
  }
});
