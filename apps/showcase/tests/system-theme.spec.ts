import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';

/**
 * tokens.css follows prefers-color-scheme without JavaScript. These checks run the
 * generated CSS in a real browser, since @scope and :where() matching can't be
 * verified by reading the file.
 */
const css = readFileSync(
  new URL('../../../packages/tokens/dist/tokens.css', import.meta.url),
  'utf8',
);
const tokens = JSON.parse(
  readFileSync(new URL('../../../packages/tokens/tokens.json', import.meta.url), 'utf8'),
) as {
  modes: Record<string, { canvas: string }>;
  brands: Record<string, { light: { primary: string }; dark: { primary: string } }>;
};

const primaryOf = (page: import('@playwright/test').Page, selector: string) =>
  page
    .locator(selector)
    .evaluate((el) => getComputedStyle(el).getPropertyValue('--sl-primary').trim().toLowerCase());
const canvasOf = (page: import('@playwright/test').Page, selector: string) =>
  page
    .locator(selector)
    .evaluate((el) => getComputedStyle(el).getPropertyValue('--sl-canvas').trim().toLowerCase());

const sabr = tokens.brands['sabr']!;

test.describe('dark mode from prefers-color-scheme', () => {
  test.beforeEach(({}, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'one viewport is enough');
  });

  test('a bare page follows the OS before JavaScript runs', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.setContent(
      `<html data-brand="sabr"><head><style>${css}</style></head><body><p id="t">x</p></body></html>`,
    );
    expect(await canvasOf(page, 'html')).toBe(tokens.modes['dark']!.canvas.toLowerCase());
    expect(await primaryOf(page, '#t')).toBe(sabr.dark.primary.toLowerCase());

    await page.emulateMedia({ colorScheme: 'light' });
    expect(await primaryOf(page, '#t')).toBe(sabr.light.primary.toLowerCase());
  });

  test('a forced light page keeps light, and a nested system scope follows the OS', async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.setContent(
      `<html data-theme="light"><head><style>${css}</style></head><body>
        <div id="outer" data-brand="sabr"></div>
        <section id="system" data-theme="system">
          <div id="inner" data-brand="sabr"></div>
          <div data-theme="light"><div id="forced" data-brand="sabr"></div></div>
        </section>
      </body></html>`,
    );
    expect(await primaryOf(page, '#outer')).toBe(sabr.light.primary.toLowerCase());
    expect(await canvasOf(page, '#system')).toBe(tokens.modes['dark']!.canvas.toLowerCase());
    expect(await primaryOf(page, '#inner')).toBe(sabr.dark.primary.toLowerCase());
    expect(await primaryOf(page, '#forced')).toBe(sabr.light.primary.toLowerCase());
  });
});
